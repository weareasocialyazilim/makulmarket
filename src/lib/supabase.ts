import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const supabaseUrl = rawSupabaseUrl
  ? (rawSupabaseUrl.startsWith('http://') || rawSupabaseUrl.startsWith('https://')
      ? rawSupabaseUrl
      : `https://${rawSupabaseUrl}`)
  : '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const safeSupabaseUrl = supabaseUrl || 'https://placeholder.supabase.co';
const safeSupabaseAnonKey = supabaseAnonKey || 'public-anon-key-placeholder';

/** Ayarlar yoksa hesap özellikleri kapalıdır, site hesapsız çalışır */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(safeSupabaseUrl, safeSupabaseAnonKey);
