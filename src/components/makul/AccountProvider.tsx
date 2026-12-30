'use client';

import type { User } from '@supabase/supabase-js';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { accountsEnabled, getClient, googleEnabled, SESSION_KEY } from '@/lib/account/client';
import { fingerprint, nextStep, syncedPart, withAccountData, type Link } from '@/lib/account/sync';
import { fullCatalog, recipes } from '@/lib/makul';
import { useMakul } from './MakulProvider';

const LINK_KEY = 'makulmarket-esitleme';

interface AccountValue {
  /** `loading`: oturum henüz okunmadı */
  status: 'loading' | 'out' | 'in';
  email: string;
  sync: 'waiting' | 'saved' | 'failed' | 'ask';
  google: boolean;
  /** Hata metni döner, başarılıysa boş */
  sendCode: (email: string) => Promise<string>;
  verifyCode: (email: string, code: string) => Promise<string>;
  signInWithGoogle: () => Promise<string>;
  signOut: () => Promise<string>;
  deleteAccount: () => Promise<string>;
  /** İki taraf farklıysa hangisi kalsın? */
  keep: (side: 'device' | 'account') => void;
  retry: () => void;
}

const AccountContext = createContext<AccountValue | null>(null);
/** Üyelik kapalıysa null */
export const useAccount = () => useContext(AccountContext);

function readLink(): Link | null {
  try {
    const x = JSON.parse(localStorage.getItem(LINK_KEY) ?? 'null');
    return x && typeof x.user === 'string' && Number.isInteger(x.rev) && typeof x.data === 'string' ? x : null;
  } catch {
    return null;
  }
}
const writeLink = (link: Link | null) => {
  try {
    if (link) localStorage.setItem(LINK_KEY, JSON.stringify(link));
    else localStorage.removeItem(LINK_KEY);
  } catch {
    // Depolama kapalı
  }
};
const hasSession = () => {
  try {
    return localStorage.getItem(SESSION_KEY) !== null;
  } catch {
    return false;
  }
};

function errorText(error: { code?: string; message?: string; status?: number }): string {
  switch (error.code) {
    case 'otp_expired': return 'Kod yanlış ya da süresi dolmuş. Yeni kod isteyebilirsin.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit': return 'Çok sık denendi. Biraz bekleyip yeniden dene.';
    case 'email_address_not_authorized': return 'Bu adrese henüz e-posta gönderemiyoruz.';
    case 'email_address_invalid':
    case 'validation_failed': return 'E-posta adresini kontrol et.';
    case 'signup_disabled': return 'Yeni hesap açma şu an kapalı.';
  }
  return error.status === 429 ? 'Çok sık denendi. Biraz bekleyip yeniden dene.' : 'Bağlanamadık. İnternetini kontrol edip yeniden dene.';
}
/** Ağ hatası da dahil her sonucu metne çevirir */
async function attempt(work: () => Promise<{ error: { code?: string; message?: string; status?: number } | null }>): Promise<string> {
  try {
    const { error } = await work();
    return error ? errorText(error) : '';
  } catch {
    return errorText({});
  }
}

export function AccountProvider({ children }: { children: ReactNode }) {
  return accountsEnabled ? <Enabled>{children}</Enabled> : children;
}

function Enabled({ children }: { children: ReactNode }) {
  const { saved: state, ready, replace, notify } = useMakul();
  const path = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AccountValue['status']>('loading');
  const [sync, setSync] = useState<AccountValue['sync']>('waiting');
  const [google, setGoogle] = useState(false);
  const [wanted, setWanted] = useState(false);

  // Hesabı olmayan ziyaretçi üyelik kitaplığını indirmez
  useEffect(() => {
    if (path === '/profil' || hasSession()) setWanted(true);
    else setStatus((s) => (s === 'loading' ? 'out' : s));
  }, [path]);

  useEffect(() => {
    if (!wanted) return;
    let stop = () => {};
    let gone = false;
    setStatus('loading');
    getClient()
      .then((client) => {
        if (gone) return;
        const { data } = client.auth.onAuthStateChange((_event, session) => {
          setUser((old) => (old?.id === session?.user.id ? old : session?.user ?? null));
          setStatus(session ? 'in' : 'out');
        });
        stop = () => data.subscription.unsubscribe();
      })
      .catch(() => setStatus('out'));
    return () => { gone = true; stop(); };
  }, [wanted]);

  useEffect(() => {
    if (path !== '/profil') return;
    googleEnabled().then(setGoogle);
    const failed = new URLSearchParams(location.search).has('error') || location.hash.includes('error=');
    if (failed) {
      notify('Giriş tamamlanmadı, yeniden dene');
      history.replaceState(null, '', '/profil');
    }
  }, [path, notify]);

  const latest = useRef(state);
  latest.current = state;
  const userId = user?.id ?? null;
  const active = useRef(userId);
  active.current = userId;
  const running = useRef(false);
  const again = useRef(false);

  const runSync = useCallback(async () => {
    if (!active.current) return;
    if (running.current) { again.current = true; return; }
    running.current = true;
    try {
      const client = await getClient();
      // Her tur sunucuyu yeniden okur; araya başka cihaz girdiyse baştan karar verilir
      for (let tries = 0; tries < 4; tries++) {
        again.current = false;
        const id: string | null = active.current;
        if (!id) return;
        const { data: row, error } = await client.from('account_state').select('data, rev').eq('user_id', id).maybeSingle();
        if (error) throw error;
        if (active.current !== id) return;
        const local = latest.current;
        const mine = syncedPart(local);
        const remoteState = row && withAccountData(local, row.data, fullCatalog, recipes);
        const remote = remoteState && { rev: row.rev as number, data: syncedPart(remoteState) };
        const step = nextStep(id, readLink(), mine, remote);

        if (step === 'ask') { setSync('ask'); return; }
        if (step === 'pull' && remoteState && remote) {
          writeLink({ user: id, rev: remote.rev, data: fingerprint(remote.data) });
          replace(remoteState);
        } else if (step === 'link' && remote) {
          writeLink({ user: id, rev: remote.rev, data: fingerprint(mine) });
        } else if (step === 'push') {
          const table = client.from('account_state');
          const rev = (remote?.rev ?? 0) + 1;
          const { data: saved, error: failed } = remote
            ? await table.update({ data: mine, rev }).eq('user_id', id).eq('rev', remote.rev).select('rev')
            : await table.insert({ user_id: id, data: mine, rev }).select('rev');
          if (failed && failed.code !== '23505') throw failed;
          if (failed || !saved?.length) continue;
          writeLink({ user: id, rev, data: fingerprint(mine) });
        }
        if (!again.current) { setSync('saved'); return; }
      }
      setSync('failed');
    } catch {
      setSync('failed');
    } finally {
      running.current = false;
    }
  }, [replace]);

  // Girişte ve cihaza geri dönünce hesaba bakılır
  useEffect(() => {
    if (!userId || !ready) return;
    setSync('waiting');
    runSync();
    const look = () => document.visibilityState === 'visible' && runSync();
    document.addEventListener('visibilitychange', look);
    addEventListener('online', look);
    return () => {
      document.removeEventListener('visibilitychange', look);
      removeEventListener('online', look);
    };
  }, [userId, ready, runSync]);

  // Değişiklikler kısa bir beklemeyle toplu gider
  const print = useMemo(() => (userId ? fingerprint(syncedPart(state)) : ''), [state, userId]);
  useEffect(() => {
    if (!userId || !ready || sync === 'ask' || readLink()?.data === print) return;
    const timer = setTimeout(runSync, 1200);
    return () => clearTimeout(timer);
  }, [print, userId, ready, sync, runSync]);

  const value = useMemo<AccountValue>(
    () => ({
      status,
      email: user?.email ?? '',
      sync,
      google,
      sendCode: (email) =>
        attempt(async () => (await getClient()).auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/profil` } })),
      verifyCode: (email, token) => attempt(async () => (await getClient()).auth.verifyOtp({ email, token, type: 'email' })),
      signInWithGoogle: () =>
        attempt(async () => (await getClient()).auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/profil` } })),
      signOut: () => attempt(async () => (await getClient()).auth.signOut({ scope: 'local' })),
      deleteAccount: () =>
        attempt(async () => {
          const client = await getClient();
          const result = await client.rpc('delete_account');
          if (result.error) return result;
          writeLink(null);
          // Hesap artık yok: yalnızca bu cihazdaki oturum kapanır
          await client.auth.signOut({ scope: 'local' });
          return { error: null };
        }),
      keep: async (side) => {
        if (!userId) return;
        setSync('waiting');
        try {
          const { data: row, error } = await (await getClient()).from('account_state').select('data, rev').eq('user_id', userId).maybeSingle();
          if (error) throw error;
          if (row) {
            // Seçilen taraf son hâl sayılır, eşitleme gerisini yapar
            const theirs = withAccountData(latest.current, row.data, fullCatalog, recipes);
            writeLink({ user: userId, rev: row.rev, data: side === 'device' ? '' : fingerprint(syncedPart(theirs)) });
            if (side === 'account') replace(theirs);
          }
          if (side === 'device') runSync();
          else setSync('saved');
        } catch {
          setSync('ask');
          notify('Bağlanamadık, yeniden dene');
        }
      },
      retry: () => { setSync('waiting'); runSync(); },
    }),
    [status, user, sync, google, userId, runSync, replace, notify],
  );
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}
