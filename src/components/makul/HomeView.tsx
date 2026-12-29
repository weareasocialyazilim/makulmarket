'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AllergenNotice } from './Allergens';
import { AskForm } from './AskForm';
import { DishList } from './DishList';
import { CalendarIcon, SearchIcon } from './icons';
import { useMakul } from './MakulProvider';
import { Page } from './Page';
import { PastBaskets } from './PastBaskets';

export function HomeView() {
  const { draftDish } = useMakul();
  const router = useRouter();
  return (
    <Page
      zone={<><h1 className="ask-title">Bu hafta ne yiyelim?</h1><AskForm /></>}
      front={
        <div className="tiles">
          <Link className="tile" href="/plan"><CalendarIcon size={28} /><span><b>Haftalık plan</b>Yedi gün, bütçene göre</span></Link>
          <Link className="tile" href="/alisveris"><SearchIcon size={28} /><span><b>Normal alışveriş</b>Ürünleri tek tek ekle</span></Link>
        </div>
      }
    >
      <section>
        <h2>Uygun ev yemekleri</h2>
        <DishList group="home" links mainOnly limit={3} onPick={(id) => { draftDish(id); router.push('/yemek'); }} />
        <AllergenNotice />
        <p><Link className="t" href="/yemek">Bütün yemekleri gör</Link></p>
      </section>
      <PastBaskets />
      <p className="sub">
        Üç yol da aynı sepeti doldurur. Sonunda her marketin toplamını teslimat ücreti, minimum sepeti ve eksik ürünleriyle birlikte görürsün.
      </p>
    </Page>
  );
}
