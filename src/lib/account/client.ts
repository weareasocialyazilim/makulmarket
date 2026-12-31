import type { SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim();
const url = rawUrl && !/^https?:\/\//.test(rawUrl) ? `https://${rawUrl}` : rawUrl;
const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();

/** Ayarlar yoksa üyelik kapalıdır, site hesapsız çalışır */
export const accountsEnabled = Boolean(url && key);

export const SESSION_KEY = 'makulmarket-oturum';

let client: Promise<SupabaseClient> | undefined;

/** Kitaplık yalnızca hesap sayfasında ya da oturum varken indirilir */
export const getClient = () =>
  (client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, key, { auth: { storageKey: SESSION_KEY, flowType: 'pkce' } }),
  ));

/** Google girişi Supabase panelinde açılmadan düğmesi görünmez */
export async function googleEnabled(): Promise<boolean> {
  try {
    const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } });
    return res.ok && (await res.json())?.external?.google === true;
  } catch {
    return false;
  }
}
