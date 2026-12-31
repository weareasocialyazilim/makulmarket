'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DishList } from './DishList';
import { useMakul } from './MakulProvider';
import { MenuCards } from './MenuCards';
import { Page } from './Page';
import { PastBaskets } from './PastBaskets';

export function EmptyCart() {
  const { draftDish } = useMakul();
  const router = useRouter();
  return (
    <Page
      zone={
        <>
          <h1>Sepetin boş</h1>
          <p>Bir yemek söyle, haftanı planla ya da ürün ekle.</p>
          <div className="row acts">
            <Link className="b" href="/yemek">Yemek söyle</Link>
            <Link className="o" href="/plan">Haftalık plan</Link>
            <Link className="o" href="/alisveris">Alışveriş</Link>
            <Link className="o" href="/liste-ekle">Listemi ekle</Link>
          </div>
        </>
      }
    >
      <PastBaskets />
      <section>
        <div className="head"><h2>Bir yemekle başla</h2><Link className="t" href="/yemek">Hepsi</Link></div>
        <DishList group="home" links mainOnly limit={3} onPick={(id) => { draftDish(id); router.push('/yemek'); }} />
      </section>
      <MenuCards />
    </Page>
  );
}
