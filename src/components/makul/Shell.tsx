'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { catalog, tlRound } from '@/lib/makul';
import { useMakul } from './MakulProvider';

const icon = (d: ReactNode) => (
  <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const HOME = { href: '/', name: 'Ana sayfa', icon: icon(<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />) };
const SECTIONS = [
  { href: '/yemek', name: 'Yemek', icon: icon(<path d="M4 11.5h16v3a5.5 5.5 0 0 1-5.5 5.5h-5A5.5 5.5 0 0 1 4 14.5zM2 11.5h20M9 8c-1.2-1.5 1.2-2.5 0-4M14.5 8c-1.2-1.5 1.2-2.5 0-4" />) },
  { href: '/plan', name: 'Plan', icon: icon(<><rect x="4" y="5.5" width="16" height="14.5" rx="3" /><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5M8.5 14.5l2.2 2.2 4.300-4.300" /></>) },
  { href: '/alisveris', name: 'Alışveriş', icon: icon(<><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></>) },
  { href: '/sepet', name: 'Sepet', icon: icon(<path d="M3.5 9.5h17l-1.700 8.900a2 2 0 0 1-2 1.600H7.2a2 2 0 0 1-2-1.600zM8 9.5l3-5.5M16 9.5 13 4" />) },
];
/** Karşılaştırma ve liste sepetin devamıdır */
const isCurrent = (href: string, path: string) =>
  path === href || (href === '/sepet' && (path === '/karsilastir' || path === '/liste'));

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { message, cart, ready } = useMakul();
  const count = ready && cart.length > 0 ? cart.length : 0;
  const links = (list: typeof SECTIONS, icons: boolean) =>
    list.map((x) => (
      <Link key={x.href} href={x.href} aria-current={isCurrent(x.href, path) ? 'page' : undefined}>
        {icons && x.icon}
        {x.name}
        {x.href === '/sepet' && count > 0 && <> <i className="count" style={{ fontStyle: 'normal' }} aria-label={`${count} ürün`}>{count}</i></>}
      </Link>
    ));
  return (
    <div className="mm">
      <a className="skip" href="#icerik">İçeriğe geç</a>
      <header>
        <div className="w">
          <Link className="logo" href="/">
            <Image src="/icon-192.png" alt="" width={34} height={34} priority />
            Makul Market
          </Link>
          <nav className="navtop" aria-label="Bölümler">{links(SECTIONS, false)}</nav>
          <Link className="acc" href="/profil" aria-current={path === '/profil' ? 'page' : undefined}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4.5 20c.8-3.800 3.700-5.5 7.5-5.5s6.700 1.700 7.5 5.5" /></svg>
            Hesabım
          </Link>
        </div>
      </header>
      {catalog.isSample && (
        <p className="note">Örnek veriler: marketler, fiyatlar ve teslimat kuralları gerçek değildir.</p>
      )}
      <main id="icerik" tabIndex={-1}>{children}</main>
      <footer>
        <div className="w">
          <span>Makul Market satış yapmaz. Siparişi, seçtiğin marketten sen verirsin.</span>
          <span className="links">
            <Link href="/nasil-calisir">Nasıl çalışır?</Link>
            <Link href="/gizlilik-politikasi">Gizlilik ve KVKK</Link>
            <Link href="/cerez-politikasi">Çerezler</Link>
            <Link href="/uyelik-sozlesmesi">Kullanım koşulları</Link>
          </span>
        </div>
      </footer>
      <Dock path={path} />
      <nav className="tabs" aria-label="Bölümler">{links([HOME, ...SECTIONS], true)}</nav>
      <div className="toast" role="status">{message}</div>
    </div>
  );
}

/** Özet yalnızca alışveriş sayfalarında durur; karşılaştırma ve listede kendi düğmeleri var */
const DOCK_PAGES = ['/', '/yemek', '/plan', '/alisveris', '/sepet'];

function Dock({ path }: { path: string }) {
  const { cart, quotes, ready } = useMakul();
  if (!ready || !cart.length || !DOCK_PAGES.includes(path)) return null;
  const best = quotes[0];
  return (
    <aside className="dock" aria-label="Sepet özeti">
      <div>
        <b>{cart.length} ürün</b>
        <small>
          {best.status === 'below-min'
            ? `Minimum sepete ${tlRound(best.delivery?.short ?? 0)} kaldı`
            : `En uygun ${tlRound(best.comparable)}`}
        </small>
      </div>
      <Link className="b" href="/karsilastir">Karşılaştır</Link>
    </aside>
  );
}
