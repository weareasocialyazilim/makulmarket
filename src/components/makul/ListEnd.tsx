'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { catalog, tlRound } from '@/lib/makul';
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

/** Alışverişin sonu: hepsi işaretlenince ya da marketin sitesinden dönünce görünür */
export function ListEnd({ done }: { done: boolean }) {
  const { state, choice, quotes, undoable } = useMakul();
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
    undoable((s) => ({ meals: [], extra: {}, choice: null, picked: {}, ticked: [], plan: { ...s.plan, inCart: false } }), 'Alışveriş tamamlandı');
    router.push('/');
  };

  // Sonradan başka market seçildiyse eski ziyaret sorulmaz
  const market = choice?.orders.map((o) => catalog.markets[o.market]).find((m) => m.id === from)?.name;
  if (!done && !market) return null;
  if (!done) {
    return (
      <section className="end" role="status">
        <h2>Siparişi verdin mi?</h2>
        <p>{market} sitesinden döndün. Verdiysen bu sepeti kapatalım.</p>
        <div className="row">
          <button type="button" className="b" onClick={finish}>Evet, verdim</button>
          <button type="button" className="o" onClick={() => { forget(); setFrom(null); }}>Henüz değil</button>
        </div>
      </section>
    );
  }
  const points = pointsOf(quotes);
  const mine = choice?.orders.length === 1 ? points.find((p) => p.name === catalog.markets[choice.orders[0].market].name) : undefined;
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
