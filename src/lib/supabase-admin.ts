import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedAdminClient: SupabaseClient | null = null;

function getSupabaseAdminCredentials() {
  const rawSupabaseUrl =
    (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '').trim();
  const supabaseUrl = rawSupabaseUrl
    ? (rawSupabaseUrl.startsWith('http://') || rawSupabaseUrl.startsWith('https://')
        ? rawSupabaseUrl
        : `https://${rawSupabaseUrl}`)
    : '';

  const supabaseServiceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return { supabaseUrl, supabaseServiceRoleKey };
}

export function getSupabaseAdminClient(): SupabaseClient | null {
  if (cachedAdminClient) return cachedAdminClient;

  const { supabaseUrl, supabaseServiceRoleKey } = getSupabaseAdminCredentials();
  if (!supabaseUrl || !supabaseServiceRoleKey) return null;

  cachedAdminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return cachedAdminClient;
}
