import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl =
  (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '').trim();
const supabaseUrl = rawSupabaseUrl
  ? (rawSupabaseUrl.startsWith('http://') || rawSupabaseUrl.startsWith('https://')
      ? rawSupabaseUrl
      : `https://${rawSupabaseUrl}`)
  : '';

const supabaseServiceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.warn(
    'Supabase admin credentials missing. NEXT_PUBLIC_SUPABASE_URL/SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.'
  );
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
