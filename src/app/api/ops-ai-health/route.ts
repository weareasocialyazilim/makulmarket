import { NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase-admin';

export async function GET() {
  const supabaseAdmin = getSupabaseAdminClient();

  const env = {
    qwenApiKey: Boolean((process.env.QWEN_API_KEY || '').trim()),
    qwenModel: (process.env.QWEN_MODEL || '').trim() || null,
    qwenModels: (process.env.QWEN_MODELS || '').trim() || null,
    cronSecret: Boolean((process.env.CRON_SECRET || '').trim()),
    apiSecret: Boolean((process.env.API_SECRET || '').trim()),
    supabaseAdmin: Boolean(supabaseAdmin),
  };

  if (!supabaseAdmin) {
    return NextResponse.json({ success: true, env, metrics: null });
  }

  const sinceIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  try {
    const { data, error } = await supabaseAdmin
      .from('ai_runtime_events')
      .select('provider, tag, model, success, error_type, latency_ms, created_at')
      .gte('created_at', sinceIso)
      .order('created_at', { ascending: false })
      .limit(500);

    if (error || !data) {
      return NextResponse.json({
        success: true,
        env,
        metrics: null,
        note: 'ai_runtime_events table missing or unreadable',
      });
    }

    const total = data.length;
    const successCount = data.filter((r: any) => !!r.success).length;
    const failures = data.filter((r: any) => !r.success);
    const byErrorType: Record<string, number> = {};
    failures.forEach((f: any) => {
      const key = String(f.error_type || 'unknown');
      byErrorType[key] = (byErrorType[key] || 0) + 1;
    });
    const latencyValues = data
      .map((r: any) => Number(r.latency_ms))
      .filter((v: number) => Number.isFinite(v) && v > 0);
    const avgLatency = latencyValues.length
      ? Number((latencyValues.reduce((sum, v) => sum + v, 0) / latencyValues.length).toFixed(1))
      : null;

    return NextResponse.json({
      success: true,
      env,
      metrics: {
        windowHours: 24,
        totalCalls: total,
        successCount,
        failureCount: total - successCount,
        successRate: total ? Number(((successCount / total) * 100).toFixed(2)) : null,
        avgLatencyMs: avgLatency,
        byErrorType,
      },
    });
  } catch {
    return NextResponse.json({
      success: true,
      env,
      metrics: null,
      note: 'metrics query failed',
    });
  }
}

