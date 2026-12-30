'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { engine, inIzmir, tlRound } from '@/lib/makul';
import { barColor, parentOf, sectionOf } from '@/lib/sections';
import { isDark } from '@/lib/theme';
import { useAccount } from './AccountProvider';
import { BackLink, visit } from './BackLink';
import { BasketIcon, BowlIcon, CalendarIcon, HomeIcon, PersonIcon, SearchIcon } from './icons';
import { SwitchArea } from './Izmir';
import { Logo } from './Logo';
import { useMakul } from './MakulProvider';
import { OWNER } from '@/lib/contact';
import { useOnline } from './Waiting';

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
  '/urun': { href: '/alisveris', name: 'Alışveriş' },
  '/liste-ekle': { href: '/alisveris', name: 'Alışveriş' },
};
/** Karşılaştırma ve liste sepetin devamıdır */
const isCurrent = (href: string, path: string) =>
  path === href || (href === '/alisveris' && (path === '/urun' || path === '/liste-ekle')) || (href === '/sepet' && (path === '/karsilastir' || path === '/liste'));

export function Shell({ children }: { children: ReactNode }) {
  const full = usePathname();
  const path = parentOf(full);
  const { notify, message, undo, cart, ready, unloaded, retryItems, noPrices, retryPrices, hidden } = useMakul();
  const account = useAccount();
  const online = useOnline();
  useEffect(() => {
    const paint = () => document.querySelectorAll('meta[name=theme-color]').forEach((m) => m.setAttribute('content', barColor(sectionOf(path), isDark())));
    paint();
    addEventListener('makul-tema', paint);
    return () => removeEventListener('makul-tema', paint);
  }, [path]);
  useEffect(() => visit(full), [full]);
  const back = (path === '/liste' && inIzmir() ? BACK['/karsilastir'] : BACK[path]) ?? (path !== full ? { href: path, name: SECTIONS.find((x) => x.href === path)!.name } : undefined);
  const count = ready && cart.length > 0 ? cart.length : 0;
  const tab = [HOME, ...SECTIONS].findIndex((x) => isCurrent(x.href, path));
  const links = (list: typeof SECTIONS, icons: boolean) =>
    list.map((x) => (
      <Link key={x.href} href={x.href} aria-current={isCurrent(x.href, path) ? 'page' : undefined}>
        {icons && x.icon}
        {x.name}
        {x.href === '/sepet' && count > 0 && <> <i className="count" style={{ fontStyle: 'normal' }} key={count} aria-label={`${count} ürün`}>{count}</i></>}
      </Link>
    ));
  return (
    <div
      className="mm"
      data-s={sectionOf(path)}
      onClickCapture={(e) => {
        // Ürün sayfası sunucudan gelir; bağlantı yokken tarayıcının hata sayfasına düşülmesin
        if (navigator.onLine || !(e.target as Element).closest('a[href^="/urun/"]')) return;
        e.preventDefault();
        e.stopPropagation();
        notify('Bu ürün sayfası için internet gerekiyor');
      }}
    >
      <a className="skip" href="#icerik">İçeriğe geç</a>
      <header>
        <div className="w">
          {back && <BackLink {...back} />}
          <Link className="logo" href="/" aria-label="Makul Market, ana sayfa"><Logo /></Link>
          <nav className="navtop" aria-label="Bölümler">{links(SECTIONS, false)}</nav>
          <Link className="acc" href="/profil" aria-label="Hesabım" aria-current={path === '/profil' ? 'page' : undefined}><PersonIcon size={22} /></Link>
        </div>
      </header>
      <main id="icerik" tabIndex={-1}>
        {account?.sync === 'ask' && path !== '/profil' && (
          <p className="w clash" role="status">Hesabındaki sepet bu cihazdakinden farklı. <Link href="/profil">Hangisi kalsın?</Link></p>
        )}
        {!online && <p className="offline" role="status"><b>İnternet bağlantın yok.</b> Sepetin ve listen bu cihazda duruyor.</p>}
        {unloaded > 0 && (
          <p className="w clash" role="status">Sepetindeki {unloaded} ürünün bilgisi alınamadı, toplamlara girmiyor. <button type="button" className="t" onClick={retryItems}>Tekrar dene</button></p>
        )}
        {noPrices && (
          <p className="w clash" role="alert">İzmir’in fiyat listesi alınamadı. <button type="button" className="t" onClick={retryPrices}>Tekrar dene</button> <SwitchArea to={null}>Örnek marketlere dön</SwitchArea></p>
        )}
        {ready && hidden > 0 && path === '/sepet' && (
          <p className="w clash" role="status">{inIzmir() ? 'Örnek marketlerden' : 'İZMAR listesinden'} eklediğin {hidden} ürün burada görünmüyor. Oraya dönünce sepetinde olacak.</p>
        )}
        {children}
      </main>
      <footer>
        <div className="w">
          <span className="say-foot">Makul Market satış yapmaz. Siparişi, seçtiğin marketten sen verirsin. Bir {OWNER} projesidir.</span>
          <span className="links">
            <Link href="/menu/4-kisilik-haftalik-yemek-menusu">Haftalık menü</Link>
            <Link href="/yemekler/etsiz-yemekler">Etsiz yemekler</Link>
            <Link href="/menu/7-gunluk-iftar-menusu">İftar menüsü</Link>
            <Link href="/nasil-calisir">Nasıl çalışır?</Link>
            <Link href="/iletisim">İletişim</Link>
            <Link href="/marketini-ekle">Marketini ekle</Link>
            <Link href="/gizlilik-politikasi">Gizlilik ve KVKK</Link>
            <Link href="/cerez-politikasi">Çerezler</Link>
            <Link href="/uyelik-sozlesmesi">Kullanım koşulları</Link>
          </span>
        </div>
      </footer>
      <Dock path={path} />
      <nav className="tabs" aria-label="Bölümler" style={{ '--at': tab } as CSSProperties} data-on={tab >= 0 || undefined}>{links([HOME, ...SECTIONS], true)}</nav>
      <div className={`toast ${undo ? 'undo' : ''}`} role="status">{message}{undo && <button type="button" onClick={undo}>Geri al</button>}</div>
    </div>
  );
}

/** Özet yalnızca sepet dolarken durur; sepet, karşılaştırma ve listede kendi düğmeleri var */
const DOCK_PAGES = ['/yemek', '/plan', '/alisveris', '/urun'];

function Dock({ path }: { path: string }) {
  const { cart, quotes, quoteOptions, ready } = useMakul();
  if (!ready || !cart.length || !DOCK_PAGES.includes(path)) return null;
  if (inIzmir()) {
    const without = cart.filter((x) => !engine.hasPrice(x.product)).length;
    return (
      <aside className="dock" aria-label="Sepet özeti">
        <div>
          <b>{cart.length} ürün</b>
          <small>{without < cart.length && `İZMAR’da ${tlRound(quotes[0].total)}`}{without > 0 && `${without < cart.length ? ', ' : ''}${without} ürün listede yok`}</small>
        </div>
        <Link className="b" href="/sepet">Sepete git</Link>
      </aside>
    );
  }
  const best = quotes[0];
  const whole = engine.bestTotal(cart, quoteOptions, quotes);
  return (
    <aside className="dock" aria-label="Sepet özeti">
      <div>
        <b>{cart.length} ürün</b>
        <small>
          {whole
            ? `${whole.split ? 'İki marketten' : 'En uygun'} ${tlRound(whole.total)}`
            : best.status === 'below-min' && best.delivery ? `Minimum sepete ${tlRound(best.delivery.short)} kaldı` : 'Marketleri gör'}
        </small>
      </div>
      <Link className="b" href="/karsilastir">Karşılaştır</Link>
    </aside>
  );
}
