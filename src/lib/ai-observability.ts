import { getSupabaseAdminClient } from '@/lib/supabase-admin';

type AiEventPayload = {
  provider: 'qwen';
  tag?: string;
  model?: string;
  success: boolean;
  error_type?: string;
  error_message?: string;
  status_code?: number;
  latency_ms?: number;
};

export async function logAiEvent(payload: AiEventPayload) {
  try {
    const supabaseAdmin = getSupabaseAdminClient();
    if (!supabaseAdmin) return;

    // Best effort: table may not exist in all environments.
    await supabaseAdmin.from('ai_runtime_events').insert({
      provider: payload.provider,
      tag: payload.tag || null,
      model: payload.model || null,
      success: payload.success,
      error_type: payload.error_type || null,
      error_message: payload.error_message || null,
      status_code: payload.status_code || null,
      latency_ms: payload.latency_ms || null,
      created_at: new Date().toISOString(),
    });
  } catch {
    // observability should never break request flow
  }
}

