import { NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase-admin';

interface UnifiedProductResult {
  id: string;
  title: string;
  brand?: string;
  market: string;
  price: number;
  volume?: string;
  unitPrice?: string;
  imageUrl?: string;
  source: 'marketfiyati' | 'scraper';
}

const DISCOVERY_KEYWORDS = ['Süt', 'Ekmek', 'Yumurta', 'Peynir', 'Patates', 'Domates', 'Sıvı Yağ', 'Şeker', 'Çay', 'Makarna'];

async function runSync(request: Request) {
  const requestUrl = new URL(request.url);
  const secret = requestUrl.searchParams.get('secret');

  if (process.env.NODE_ENV === 'production' && secret !== process.env.API_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseAdmin = getSupabaseAdminClient();
  if (!supabaseAdmin) {
    return NextResponse.json(
      {
        error:
          'SUPABASE admin client olusturulamadi. NEXT_PUBLIC_SUPABASE_URL/SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY gerekli.',
      },
      { status: 500 }
    );
  }

  try {
    const allDiscoveryProducts: UnifiedProductResult[] = [];
    const apiBaseUrl = process.env.API_BASE_URL || requestUrl.origin;

    for (const q of DISCOVERY_KEYWORDS) {
      try {
        const res = await fetch(`${apiBaseUrl}/api/market-search?q=${encodeURIComponent(q)}`, {
          cache: 'no-store',
        });

        if (!res.ok) {
          console.error(`Discovery keyword failed: ${q}, status=${res.status}`);
          continue;
        }

        const data = await res.json();
        if (data.results && data.results.length > 0) {
          allDiscoveryProducts.push(...data.results.slice(0, 3));
        }
      } catch (err) {
        console.error(`Error syncing keyword ${q}:`, err);
      }
    }

    if (allDiscoveryProducts.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No products found to sync',
      });
    }

    const syncTime = new Date().toISOString();

    // Prevent duplicate primary keys in the same upsert payload.
    // Same product id can be collected under multiple keywords.
    const dedupedById = new Map<string, UnifiedProductResult>();
    for (const product of allDiscoveryProducts) {
      const existing = dedupedById.get(product.id);
      if (!existing || product.price < existing.price) {
        dedupedById.set(product.id, product);
      }
    }

    const dedupedProducts = Array.from(dedupedById.values());
    const supabaseData = dedupedProducts.map((p) => ({
      id: p.id,
      title: p.title,
      brand: p.brand,
      market: p.market,
      price: p.price,
      volume: p.volume,
      unit_price: p.unitPrice,
      image_url: p.imageUrl,
      source: p.source,
      synced_at: syncTime,
    }));

    const { error: upsertError } = await supabaseAdmin
      .from('discovery_products')
      .upsert(supabaseData, { onConflict: 'id' });

    if (upsertError) {
      throw upsertError;
    }

    return NextResponse.json({
      success: true,
      count: dedupedProducts.length,
      rawCount: allDiscoveryProducts.length,
      uniqueCount: dedupedProducts.length,
      syncedAt: syncTime,
      apiBaseUrlUsed: apiBaseUrl,
    });
  } catch (error) {
    console.error('Sync Discovery Error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: 'Sync failed', detail: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return runSync(request);
}

export async function POST(request: Request) {
  return runSync(request);
}
