'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { catalog, engine, tlRound, type MarketQuote } from '@/lib/makul';
import { mealOf, menus } from '@/lib/makul/pages';
import { AllergenNotice } from './Allergens';
import { AskForm } from './AskForm';
import { DishList } from './DishList';
import { CalendarIcon, SearchIcon } from './icons';
import { useMakul } from './MakulProvider';
import { MenuCards } from './MenuCards';
import { Page } from './Page';
import { PastBaskets } from './PastBaskets';
import { PriceLine } from './PriceLine';

/** Çizgiye yalnızca sepetin tamamını tek başına veren marketler girer */
export const pointsOf = (quotes: MarketQuote[]) =>
  quotes.filter((q) => q.status === 'ok' && !q.missing.length).map((q) => ({ name: q.info.name, value: q.comparable }));

export function HomeView() {
  const { draftDish } = useMakul();
  const router = useRouter();
  return (
    <Page
      zone={
        <>
          <h1 className="ask-title">Bu hafta ne yiyelim?</h1>
          <p className="lead">Yemeği söyle, sepetini {catalog.markets.length} markette karşılaştıralım.</p>
          <AskForm />
        </>
      }
      front={
        <div className="tiles">
          <Link className="tile" href="/plan"><CalendarIcon size={28} /><span><b>Haftalık plan</b>Yedi gün, bütçene göre</span></Link>
          <Link className="tile" href="/alisveris"><SearchIcon size={28} /><span><b>Normal alışveriş</b>Ürünleri tek tek ekle</span></Link>
        </div>
      }
    >
      <Gap />
      <section>
        <div className="head"><h2>Uygun ev yemekleri</h2><Link className="t" href="/yemek">Hepsi</Link></div>
        <DishList group="home" links mainOnly limit={6} onPick={(id) => { draftDish(id); router.push('/yemek'); }} />
        <AllergenNotice />
      </section>
      <MenuCards />
      <PastBaskets />
    </Page>
  );
}

/** Sitenin ne işe yaradığını tek bakışta gösterir: kendi sepetin, yoksa bir hazır menünün sepeti */
function Gap() {
  const { ready, cart, quotes, state } = useMakul();
  const mine = ready && cart.length > 0;
  const sample = useMemo(() => {
    if (mine) return null;
    for (const menu of menus) {
      const cartOf = engine.buildCart(menu.days.flat().map((id) => mealOf(id, menu.servings)), {}, []);
      const points = pointsOf(engine.quote(cartOf, { delivery: true }));
      if (points.length > 2) return { menu, points };
    }
    return null;
    // Bölge değişince fiyatlar da değişir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mine, state.area]);
  const points = mine ? pointsOf(quotes) : (sample?.points ?? []);
  // Karşılaştıracak kadar market yoksa da dolu sepete ana sayfadan ulaşılsın
  if (mine && points.length < 3) {
    return (
      <section className="gapcard">
        <h2>Sepetinde {cart.length} ürün var</h2>
        <Link className="b" href="/karsilastir">Marketleri karşılaştır</Link>
      </section>
    );
  }
  if (points.length < 3) return null;
  const values = points.map((p) => p.value);
  // Yazılan iki tutarın farkıyla aynı çıksın diye önce yuvarlanır
  return (
    <section className="gapcard" style={ready ? undefined : { visibility: 'hidden' }}>
      <h2>{mine ? 'Sepetinde' : 'Aynı sepette'} {tlRound(Math.round(Math.max(...values)) - Math.round(Math.min(...values)))} fark var</h2>
      <p>{mine ? `${cart.length} ürünün` : `${sample!.menu.title}: malzemelerin`} hepsi olan {points.length} market{!mine || state.delivery ? ', teslimat dahil' : ''}.</p>
      <PriceLine points={points} />
      {mine
        ? <Link className="b" href="/karsilastir">Marketleri karşılaştır</Link>
        : <Link className="b" href={`/menu/${sample!.menu.slug}`}>Bu menüye bak</Link>}
    </section>
  );
}
