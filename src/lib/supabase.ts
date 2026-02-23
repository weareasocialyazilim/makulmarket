import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const supabaseUrl = rawSupabaseUrl
  ? (rawSupabaseUrl.startsWith('http://') || rawSupabaseUrl.startsWith('https://')
      ? rawSupabaseUrl
      : `https://${rawSupabaseUrl}`)
  : '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase credentials missing. Please check your .env.local file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
