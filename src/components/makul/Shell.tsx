'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { catalog, tlRound } from '@/lib/makul';
import { useMakul } from './MakulProvider';

const TABS = [
  ['/yemek', 'Yemek söyle'],
  ['/plan', 'Haftalık plan'],
  ['/alisveris', 'Alışveriş'],
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { message } = useMakul();
  return (
    <div className="mm">
      <a className="skip" href="#icerik">İçeriğe geç</a>
      {catalog.isSample && (
        <p className="note">Örnek veriler: marketler, fiyatlar ve teslimat kuralları gerçek değildir.</p>
      )}
      <header>
        <div className="w">
          <Link className="logo" href="/">
            <Image src="/icon-192.png" alt="" width={34} height={34} priority />
            Makul Market
          </Link>
          <nav aria-label="Bölümler">
            {TABS.map(([href, name]) => (
              <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{name}</Link>
            ))}
          </nav>
          <Link className="acc" href="/profil" aria-current={path === '/profil' ? 'page' : undefined}>Hesabım</Link>
        </div>
      </header>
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
      <div className="toast" role="status">{message}</div>
    </div>
  );
}

function Dock({ path }: { path: string }) {
  const { cart, quotes, ready } = useMakul();
  if (!ready || !cart.length || path === '/liste') return null;
  const best = quotes[0];
  return (
    <div className="dock">
      <div className="w">
        <div>
          <b>{cart.length} ürün</b>
          <small>
            {best.status === 'below-min'
              ? `Minimum sepete ${tlRound(best.delivery?.short ?? 0)} kaldı`
              : `En uygun ${tlRound(best.comparable)}`}
          </small>
        </div>
        {path !== '/sepet' && <Link className={path === '/karsilastir' ? 'b' : 't'} href="/sepet">Sepeti gör</Link>}
        {path !== '/karsilastir' && (
          <Link className="b" href="/karsilastir">
            <span className="wide">Marketleri karşılaştır</span>
            <span className="narrow">Karşılaştır</span>
          </Link>
        )}
      </div>
    </div>
  );
}
