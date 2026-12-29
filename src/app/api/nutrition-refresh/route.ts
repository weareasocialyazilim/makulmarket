import { NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase-admin';
import { marketDataDisabledResponse, marketDataEnabled } from '@/lib/market-data-gate';

function isAuthorized(request: Request) {
  if (process.env.NODE_ENV !== 'production') return true;

  const authHeader = request.headers.get('authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const cronSecret = (process.env.CRON_SECRET || '').trim();
  const apiSecret = (process.env.API_SECRET || '').trim();

  const url = new URL(request.url);
  const secretParam = (url.searchParams.get('secret') || '').trim();

  if (cronSecret && bearer === cronSecret) return true;
  if (apiSecret && secretParam === apiSecret) return true;
  return false;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!marketDataEnabled()) return marketDataDisabledResponse();
  const supabaseAdmin = getSupabaseAdminClient();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: 'Supabase admin client unavailable' }, { status: 500 });
  }

  const now = Date.now();
  const maxAgeMs = 55 * 60 * 1000; // saatlik job için küçük pay
  const force = new URL(request.url).searchParams.get('force') === '1';

  const { data: latest, error: latestErr } = await supabaseAdmin
    .from('nutrition_cache')
    .select('updated_at')
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latestErr) {
    return NextResponse.json({ error: 'Failed to inspect nutrition cache freshness', detail: latestErr.message }, { status: 500 });
  }

  const lastUpdatedAt = latest?.updated_at ? new Date(latest.updated_at).getTime() : 0;
  const isFresh = lastUpdatedAt > 0 && now - lastUpdatedAt < maxAgeMs;

  if (isFresh && !force) {
    return NextResponse.json({
      success: true,
      skipped: true,
      reason: 'nutrition_cache is fresh',
      lastUpdatedAt: latest?.updated_at || null,
    });
  }

  const apiSecret = (process.env.API_SECRET || '').trim();
  const requestUrl = new URL(request.url);
  const syncUrl = `${requestUrl.origin}/api/sync-discovery${apiSecret ? `?secret=${encodeURIComponent(apiSecret)}` : ''}`;

  const syncRes = await fetch(syncUrl, { method: 'GET', cache: 'no-store' });
  const syncJson = await syncRes.json().catch(() => ({}));

  if (!syncRes.ok) {
    return NextResponse.json({ success: false, error: 'sync-discovery failed', detail: syncJson }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    skipped: false,
    synced: syncJson,
  });
}

