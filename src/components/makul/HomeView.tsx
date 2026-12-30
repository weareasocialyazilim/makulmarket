'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { IZMIR, catalog, engine, inIzmir, type MarketQuote } from '@/lib/makul';
import { mealOf, menus } from '@/lib/makul/pages';
import { AllergenNotice } from './Allergens';
import { AskForm } from './AskForm';
import { DishList } from './DishList';
import { CalendarIcon, SearchIcon } from './icons';
import { useMakul } from './MakulProvider';
import { MenuCards } from './MenuCards';
import { SwitchArea } from './Izmir';
import { Journey } from './Journey';
import { Money } from './Money';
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
          <h1 className="ask-title">{inIzmir() ? 'Yemeğin İZMAR’da kaça geliyor?' : 'Sepetin hangi markette daha ucuz?'}</h1>
          <p className="lead">{inIzmir()
            ? 'Ne pişireceğini yaz, malzemeleri biz çıkaralım. Sepetini belediyenin yayımladığı gerçek İZMAR fiyatlarıyla hesaplayalım.'
            : 'Ne pişireceğini yaz, malzemeleri biz çıkaralım. Teslimat dahil her markette kaç TL tuttuğunu yan yana gör.'}</p>
          <AskForm />
        </>
      }
      front={
        <div className="tiles">
          <Link className="tile" href="/plan"><CalendarIcon size={28} /><span><b>Haftalık plan</b>Yedi gün, bütçene göre</span></Link>
          <Link className="tile" href="/alisveris"><SearchIcon size={28} /><span><b>Alışveriş</b>Ürünleri tek tek ekle</span></Link>
        </div>
      }
    >
      <Steps />
      <Gap />
      {catalog.isSample && (
        <section className="gapcard real">
          <p className="kind"><b>Gerçek fiyat</b></p>
          <h2>İzmir’de gerçek fiyatla dene</h2>
          <p>Yemek, alışveriş ve sepet, İzmir Büyükşehir Belediyesi’nin yayımladığı İZMAR fiyat listesiyle çalışır.</p>
          <SwitchArea to={IZMIR} className="b">İzmir’e geç</SwitchArea>
        </section>
      )}
      <section>
        <div className="head"><h2>{inIzmir() ? 'Malzemesi İZMAR’da olan yemekler' : 'Uygun ev yemekleri'}</h2><Link className="t" href="/yemek">Hepsi</Link></div>
        <DishList group="home" links mainOnly limit={6} onPick={(id) => { draftDish(id); router.push('/yemek'); }} />
        <AllergenNotice />
      </section>
      <MenuCards />
      <PastBaskets />
      <p className="sub">Toplamları <Link href="/nasil-calisir">nasıl hesapladığımızı</Link> oku. Market misin? <Link href="/marketini-ekle">Marketini ekle</Link>.</p>
    </Page>
  );
}

/** İlk gelene üç adımda ne olacağını anlatır; sepeti ya da geçmişi olana görünmez */
function Steps() {
  const { ready, cart, state } = useMakul();
  if (ready && (cart.length > 0 || state.history.length > 0)) return null;
  return (
    <section>
      <h2>Nasıl çalışır?</h2>
      <ol className="how">
        <li><b>Yemeğini ya da ürünlerini seç</b>Malzeme listesi ve sepet kendiliğinden hazırlanır.</li>
        {inIzmir() ? (
          <>
            <li><b>Tutarı gör</b>İZMAR listesindeki fiyatlarla hesaplarız, listede olmayanı ayrıca yazarız.</li>
            <li><b>Listeni al</b>Alışverişi mağazada yaparsın. Burada satış ve ödeme yok.</li>
          </>
        ) : (
          <>
            <li><b>Marketleri karşılaştır</b>Aynı sepetin teslimat dahil toplamını görürsün.</li>
            <li><b>Siparişi markette ver</b>Listeni alıp seçtiğin markete geçersin. Burada satış ve ödeme yok.</li>
          </>
        )}
      </ol>
    </section>
  );
}

/** Sitenin ne işe yaradığını tek bakışta gösterir: kendi sepetin, yoksa bir hazır menünün sepeti */
function Gap() {
  const { ready, cart, quotes, state, choice, orderedAt } = useMakul();
  const mine = ready && cart.length > 0;
  const sample = useMemo(() => {
    if (mine || inIzmir()) return null;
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
  // Yarım kalan listeye dönüş, karşılaştırmadan önce gelir
  const total = choice?.orders.reduce((t, o) => t + o.items.length, 0) ?? 0;
  const got = choice?.orders.flatMap((o) => o.items).filter((x) => state.ticked.includes(x.product)).length ?? 0;
  if (mine && orderedAt) {
    return (
      <section className="gapcard">
        <Journey step={3} />
        <h2>Siparişi verdin</h2>
        <p>Gelince sepeti kapat, istersen sonra yeniden kullan.</p>
        <Link className="b" href="/liste">Siparişe dön</Link>
      </section>
    );
  }
  if (mine && got > 0) {
    return (
      <section className="gapcard">
        <h2>{got === total ? 'Listen tamam' : 'Listen yarım kaldı'}</h2>
        <p>{got}/{total} ürün alındı.</p>
        <Link className="b" href="/liste">Listeye dön</Link>
      </section>
    );
  }
  // Karşılaştıracak kadar market yoksa da dolu sepete ana sayfadan ulaşılsın
  if (mine && points.length < 3) {
    return (
      <section className="gapcard">
        <h2>Sepetinde {cart.length} ürün var</h2>
        {inIzmir() ? <Link className="b" href="/sepet">Sepete git</Link> : <Link className="b" href="/karsilastir">Marketleri karşılaştır</Link>}
      </section>
    );
  }
  if (points.length < 3) return null;
  const values = points.map((p) => p.value);
  // Yazılan iki tutarın farkıyla aynı çıksın diye önce yuvarlanır
  return (
    <section className={`gapcard ${ready ? '' : 'wait'}`} aria-busy={!ready}>
      <h2>{mine ? 'Sepetinde' : catalog.isSample ? 'Örneğin aynı sepette' : 'Aynı sepette'} <Money round value={Math.round(Math.max(...values)) - Math.round(Math.min(...values))} /> fark var</h2>
      <p>{mine ? `${cart.length} ürünün` : `${sample!.menu.title}: malzemelerin`} hepsi olan {points.length} market{!mine || state.delivery ? ', teslimat dahil' : ''}.</p>
      <PriceLine points={points} />
      {mine
        ? <Link className="b" href="/karsilastir">Marketleri karşılaştır</Link>
        : <Link className="b" href={`/menu/${sample!.menu.slug}`}>Bu menüye bak</Link>}
    </section>
  );
}
