'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { tlRound } from '@/lib/makul';
import { sectionOf } from '@/lib/sections';
import { useAccount } from './AccountProvider';
import { BackIcon, BasketIcon, BowlIcon, CalendarIcon, HomeIcon, PersonIcon, SearchIcon } from './icons';
import { useMakul } from './MakulProvider';

const HOME = { href: '/', name: 'Ana sayfa', icon: <HomeIcon /> };
const SECTIONS = [
  { href: '/yemek', name: 'Yemek', icon: <BowlIcon /> },
  { href: '/plan', name: 'Plan', icon: <CalendarIcon /> },
  { href: '/alisveris', name: 'Alışveriş', icon: <SearchIcon /> },
  { href: '/sepet', name: 'Sepet', icon: <BasketIcon /> },
];
/** Sepetin devamı olan sayfalarda telefonda logonun yerine geri bağlantısı durur */
const BACK: Record<string, { href: string; name: string } | undefined> = {
  '/karsilastir': { href: '/sepet', name: 'Sepet' },
  '/liste': { href: '/karsilastir', name: 'Marketler' },
};
/** Karşılaştırma ve liste sepetin devamıdır */
const isCurrent = (href: string, path: string) =>
  path === href || (href === '/sepet' && (path === '/karsilastir' || path === '/liste'));

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { message, cart, ready } = useMakul();
  const account = useAccount();
  const back = BACK[path];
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
    <div className="mm" data-s={sectionOf(path)}>
      <a className="skip" href="#icerik">İçeriğe geç</a>
      <header>
        <div className="w">
          {back && <Link className="back" href={back.href}><BackIcon size={22} />{back.name}</Link>}
          <Link className="logo" href="/">Makul Market</Link>
          <nav className="navtop" aria-label="Bölümler">{links(SECTIONS, false)}</nav>
          <Link className="acc" href="/profil" aria-label="Hesabım" aria-current={path === '/profil' ? 'page' : undefined}><PersonIcon size={22} /></Link>
        </div>
      </header>
      <main id="icerik" tabIndex={-1}>
        {account?.sync === 'ask' && path !== '/profil' && (
          <p className="w clash" role="status">Hesabındaki sepet bu cihazdakinden farklı. <Link href="/profil">Hangisi kalsın?</Link></p>
        )}
        {children}
      </main>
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

/** Özet yalnızca sepet dolarken durur; sepet, karşılaştırma ve listede kendi düğmeleri var */
const DOCK_PAGES = ['/', '/yemek', '/plan', '/alisveris'];

function Dock({ path }: { path: string }) {
  const { cart, quotes, ready } = useMakul();
  if (!ready || !cart.length || !DOCK_PAGES.includes(path)) return null;
  const best = quotes[0];
  return (
    <aside className="dock" aria-label="Sepet özeti">
      <div>
        <b>{cart.length} ürün</b>
        <small>
          {best.status === 'below-min' && best.delivery
            ? `Minimum sepete ${tlRound(best.delivery.short)} kaldı`
            : best.status === 'ok' ? `En uygun ${tlRound(best.comparable)}` : 'Marketleri gör'}
        </small>
      </div>
      <Link className="b" href="/karsilastir">Karşılaştır</Link>
    </aside>
  );
}
