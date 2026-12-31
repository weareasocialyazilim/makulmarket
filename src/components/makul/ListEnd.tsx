'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { catalog, inIzmir, tlRound, unbroken } from '@/lib/makul';
import { pointsOf } from './HomeView';
import { useMakul } from './MakulProvider';

/** Hangi markete gidildi. Sekme yenilense de dönünce sorulabilsin diye oturumda durur */
const LEFT_KEY = 'makul-markete-gitti';
export const leaveFor = (market: string) => {
  try {
    sessionStorage.setItem(LEFT_KEY, market);
  } catch {
    // Depolama kapalı: dönüşte sorulmaz
  }
};
const forget = () => {
  try {
    sessionStorage.removeItem(LEFT_KEY);
  } catch {
    // Depolama kapalı
  }
};

/** Listedeki sıradaki adım: siparişi ver, teslimatı bekle, bitir */
export function ListEnd({ done }: { done: boolean }) {
  const { state, choice, quotes, undoable, orderedAt, setOrdered } = useMakul();
  const router = useRouter();
  const [from, setFrom] = useState<string | null>(null);
  useEffect(() => {
    const read = () => {
      if (document.visibilityState !== 'visible') return;
      try {
        setFrom(sessionStorage.getItem(LEFT_KEY));
      } catch {
        // Depolama kapalı
      }
    };
    read();
    document.addEventListener('visibilitychange', read);
    addEventListener('pageshow', read);
    return () => {
      document.removeEventListener('visibilitychange', read);
      removeEventListener('pageshow', read);
    };
  }, []);

  // Son ürün listenin dibinde işaretlenir; bitiş kartı üstte kaldığı için oraya götürür
  const card = useRef<HTMLElement>(null);
  const wasDone = useRef(done);
  useEffect(() => {
    if (done && !wasDone.current) {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      card.current?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    }
    wasDone.current = done;
  }, [done]);

  const finish = () => {
    forget();
    // Market seçilirken sepet geçmişe yazıldı, ana sayfadan geri getirilebilir
    undoable((s) => ({ meals: [], extra: {}, choice: null, picked: {}, ticked: [], ordered: null, plan: { ...s.plan, inCart: false } }), 'Alışveriş tamamlandı');
    router.push('/');
  };

  // Sonradan başka market seçildiyse eski ziyaret sorulmaz
  const market = choice?.orders.map((o) => catalog.markets[o.market]).find((m) => m.id === from)?.name;
  if (!choice) return null;
  const answer = (yes: boolean) => {
    forget();
    setFrom(null);
    setOrdered(yes);
  };
  const names = choice.orders.map((o) => catalog.markets[o.market].name).join(' ve ');
  if (!done && inIzmir()) {
    return (
      <section className="end">
        <small>Sıradaki adım</small>
        <h2>Mağazaya git: İZMAR</h2>
        <p>Aldıklarını listede işaretle. Hangi şubede ne olduğunu bilmiyoruz. Son fiyat, mağazadaki fiyattır.</p>
      </section>
    );
  }
  if (!done && orderedAt) {
    // "Yarın" gibi saatler yalnızca siparişin verildiği gün doğrudur
    const today = new Date(orderedAt).toDateString() === new Date().toDateString();
    const times = choice.orders.flatMap((o) => (o.delivery ? [`${choice.orders.length > 1 ? `${catalog.markets[o.market].name}: ` : ''}${unbroken(o.delivery.option.time)}`] : []));
    return (
      <section className="end" role="status">
        <small>Sıradaki adım</small>
        <h2>{state.delivery ? 'Teslimatı bekle' : 'Mağazadan al'}</h2>
        <p>
          {today && times.length > 0 && `Listede seçtiğin zaman ${times.join(', ')}. `}
          {state.delivery ? 'Kesin saat, marketin sana gönderdiği sipariş bilgisindedir.' : 'Hazır olunca market haber verir.'}
        </p>
        <div className="row">
          <button type="button" className="b" onClick={finish}>Geldi, sepeti kapat</button>
          <button type="button" className="o" onClick={() => answer(false)}>Sipariş vermedim</button>
        </div>
      </section>
    );
  }
  if (!done && market) {
    return (
      <section className="end" role="status">
        <h2>Siparişi verdin mi?</h2>
        <p>{market} sitesinden döndün.</p>
        <div className="row">
          <button type="button" className="b" onClick={() => answer(true)}>Evet, verdim</button>
          <button type="button" className="o" onClick={() => answer(false)}>Henüz değil</button>
        </div>
      </section>
    );
  }
  if (!done) {
    const only = choice.orders.length === 1 ? catalog.markets[choice.orders[0].market] : null;
    return (
      <section className="end">
        <small>Sıradaki adım</small>
        <h2>{state.delivery ? `Siparişi ver: ${names}` : `Mağazaya git: ${names}`}</h2>
        <p>
          <b>Burada sipariş verilmedi, ödeme alınmadı.</b>{' '}
          {catalog.isSample
            ? 'Buradaki marketler örnek. Gerçek marketler eklendiğinde buradan seçtiğin marketin sitesine geçeceksin.'
            : state.delivery ? 'Ürünleri marketin sitesinde sepete kendin eklersin.' : 'Aldıklarını listede işaretle.'}{' '}
          {state.delivery ? 'Teslimat saatini, minimum sepeti ve son ücreti market belirler.' : 'Son fiyat, mağazadaki fiyattır.'}
        </p>
        <div className="row">
          {only?.url && <a className="b" href={only.url} target="_blank" rel="noopener noreferrer" onClick={() => leaveFor(only.id)}>{only.name} sitesine git</a>}
          {state.delivery && <button type="button" className={only?.url ? 'o' : 'b'} onClick={() => answer(true)}>Siparişi verdim</button>}
        </div>
      </section>
    );
  }
  const points = pointsOf(quotes);
  const mine = choice.orders.length === 1 ? points.find((p) => p.name === catalog.markets[choice.orders[0].market].name) : undefined;
  const gap = mine && points.length > 1 ? Math.round(Math.max(...points.map((p) => p.value))) - Math.round(mine.value) : 0;
  return (
    <section className="end" role="status" ref={card}>
      <i className="ball" aria-hidden="true" />
      <h2>Liste tamam</h2>
      <p>
        {gap > 0
          ? `Hesabımıza göre bu sepet, en pahalı markete kıyasla ${tlRound(gap)} daha uygundu${catalog.isSample ? ' (örnek fiyatlarla)' : ''}.`
          : 'Listendeki her şeyi işaretledin.'}
        {' '}Sepetini ana sayfadan yeniden getirebilirsin.
      </p>
      <div className="row"><button type="button" className="b" onClick={finish}>Alışverişi bitir</button></div>
    </section>
  );
}
