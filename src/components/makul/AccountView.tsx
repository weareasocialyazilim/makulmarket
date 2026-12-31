'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { initialState } from '@/lib/makul/state';
import { isDark, setDark } from '@/lib/theme';
import { useAccount } from './AccountProvider';
import { AllergenPicker } from './Allergens';
import { AddressButton } from './AddressPicker';
import { GoogleIcon } from './icons';
import { useMakul } from './MakulProvider';
import { Page } from './Page';

export function AccountView() {
  const { update, notify } = useMakul();
  const account = useAccount();
  const signedIn = account?.status === 'in';
  return (
    <Page>
      <h1>Hesabım</h1>
      <section>
        <h2>Üyelik</h2>
        {!account ? (
          <p className="sub">Hesap açma henüz kapalı. Sepet, plan ve karşılaştırma için hesaba gerek yok.</p>
        ) : account.status === 'loading' ? (
          <p className="sub" role="status">Yükleniyor</p>
        ) : signedIn ? (
          <SignedIn />
        ) : (
          <SignIn />
        )}
      </section>
      <section>
        <h2>Adresin</h2>
        <p className="sub">Fiyatları ve marketleri adresine göre gösteririz. Adresin yalnızca bu cihazda kalır.</p>
        <AddressButton className="o" />
      </section>
      <DarkSwitch />
      <AllergenPicker />
      <section>
        <h2>Bu cihazdaki bilgiler</h2>
        <p className="sub">
          {signedIn
            ? 'Sepetin, son sepetlerin, haftalık planın ve evde var dediklerin hesabınla eşitlenir. Adresin ve alerjen seçimin yalnızca bu tarayıcıda kalır.'
            : 'Sepetin, son sepetlerin, haftalık planın, evde var dediklerin, adresin ve alerjen seçimin yalnızca bu tarayıcıda saklanır.'}
        </p>
        <button
          type="button"
          className="o"
          onClick={() => {
            const text = signedIn
              ? 'Bu cihazdaki ve hesabındaki sepetler ile plan, ayrıca bu cihazdaki adres, alerjen ve tema seçimi silinsin mi?'
              : 'Bu cihazdaki sepetler, plan, adres, alerjen ve tema seçimi silinsin mi?';
            if (!window.confirm(text)) return;
            update(initialState());
            setDark(false);
            notify('Bilgiler silindi');
          }}
        >
          Hepsini sil
        </button>
      </section>
    </Page>
  );
}

function DarkSwitch() {
  const [dark, set] = useState(false);
  useEffect(() => {
    const read = () => set(isDark());
    read();
    addEventListener('makul-tema', read);
    return () => removeEventListener('makul-tema', read);
  }, []);
  return (
    <label className="sw">
      Koyu tema
      <input
        type="checkbox"
        role="switch"
        checked={dark}
        onChange={(e) => {
          setDark(e.target.checked);
        }}
      />
    </label>
  );
}

function SignIn() {
  const account = useAccount()!;
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (work: () => Promise<string>) => {
    setBusy(true);
    setError('');
    const problem = await work();
    setBusy(false);
    setError(problem);
    return !problem;
  };
  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    if (await run(() => account.sendCode(email.trim()))) { setSent(true); setCode(''); }
  };
  const verify = (e: FormEvent) => {
    e.preventDefault();
    run(() => account.verifyCode(email.trim(), code));
  };

  return (
    <>
      <p className="sub">Hesap zorunlu değil. Açarsan sepetin ve planın telefonunda ve bilgisayarında aynı olur. Şifre yok, e-postana kod gelir.</p>
      <div className="account">
        {sent ? (
          <form className="account" onSubmit={verify}>
            <p role="status"><b>{email.trim()}</b> adresine giriş kodu gönderdik. Gelmediyse istenmeyen klasörüne de bak.</p>
            <label className="f code">
              E-postadaki kod
              <input
                key="code" required autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10}
                title="Kod en az 6 rakamdır" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              />
            </label>
            {error && <p className="miss" role="alert">{error}</p>}
            <button type="submit" className="b" disabled={busy}>Giriş yap</button>
            <div className="row">
              <button type="button" className="t" disabled={busy} onClick={() => send()}>Yeni kod gönder</button>
              <button type="button" className="t" disabled={busy} onClick={() => { setSent(false); setError(''); }}>E-postayı değiştir</button>
            </div>
          </form>
        ) : (
          <>
            {account.google && (
              <button type="button" className="o google" disabled={busy} onClick={() => run(account.signInWithGoogle)}>
                <GoogleIcon />Google ile devam et
              </button>
            )}
            <form className="account" onSubmit={send}>
              <label className="f">
                E-posta
                <input key="email" type="email" required autoComplete="email" inputMode="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              {error && <p className="miss" role="alert">{error}</p>}
              <button type="submit" className="b" disabled={busy}>Kod gönder</button>
            </form>
            <small>
              Hesap açarak <Link className="t" href="/uyelik-sozlesmesi">kullanım koşullarını</Link> kabul edersin. Bilgilerini nasıl
              sakladığımız <Link className="t" href="/gizlilik-politikasi">gizlilik metninde</Link> yazıyor.
            </small>
          </>
        )}
      </div>
    </>
  );
}

const SYNC_TEXT = {
  waiting: 'Hesabınla eşitleniyor',
  saved: 'Sepetin ve planın hesabında kayıtlı',
  failed: 'Hesabınla eşitlenemedi. Değişikliklerin bu cihazda duruyor.',
  ask: '',
};

function SignedIn() {
  const account = useAccount()!;
  const { notify } = useMakul();
  const [busy, setBusy] = useState(false);
  const run = async (work: () => Promise<string>, done: string) => {
    setBusy(true);
    const problem = await work();
    setBusy(false);
    notify(problem || done);
  };
  return (
    <>
      <p><b>{account.email}</b></p>
      {account.sync === 'ask' ? (
        <div className="say" role="alert">
          <b>Hangisi kalsın?</b>
          <p>Hesabındaki sepet ve plan bu cihazdakinden farklı. Seçmediğin silinir.</p>
          <div className="row">
            <button type="button" className="o" onClick={() => account.keep('account')}>Hesabımdaki</button>
            <button type="button" className="o" onClick={() => account.keep('device')}>Bu cihazdaki</button>
          </div>
        </div>
      ) : (
        <p className="sub" role="status">
          {SYNC_TEXT[account.sync]} {account.sync === 'failed' && <button type="button" className="t" onClick={account.retry}>Yeniden dene</button>}
        </p>
      )}
      <div className="row acts">
        <button type="button" className="o" disabled={busy} onClick={() => run(account.signOut, 'Çıkış yapıldı, sepetin bu cihazda duruyor')}>Çıkış yap</button>
        <button
          type="button"
          className="t"
          disabled={busy}
          onClick={() => {
            if (window.confirm('Hesabın ve hesabındaki sepet ile plan kalıcı olarak silinsin mi? Bu cihazdakiler durur.')) run(account.deleteAccount, 'Hesabın silindi');
          }}
        >
          Hesabımı sil
        </button>
      </div>
    </>
  );
}
