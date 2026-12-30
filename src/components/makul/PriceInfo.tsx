'use client';

import { useEffect, useState } from 'react';
import { IZMIR, allAreas, catalog, currentArea, engine, fullCatalog, inIzmir, izmirData, type CartLine, type Market } from '@/lib/makul';
import { isStale, priceDateText } from '@/lib/makul/price-feed';
import { SwitchArea, dayOf } from './Izmir';
import { useMakul } from './MakulProvider';

/** Hangi veriyle çalıştığımızı her sayfada söyler: örnek mi, gerçekse kimin, ne zamanın ve nerenin */
export function DataNotice() {
  const { state } = useMakul();
  const [now, setNow] = useState(0);
  useEffect(() => setNow(Date.now()), []);
  if (catalog.isSample) return <p className="kind"><b>Örnek fiyatlar</b><SwitchArea to={IZMIR}>İzmir’de gerçek fiyatları gör</SwitchArea></p>;
  if (inIzmir()) {
    const date = izmirData()?.updatedAt;
    return <p className="kind"><b>Gerçek fiyat</b><span>İzmir, İZMAR listesi{date && `, ${dayOf(date)}`}</span><SwitchArea to={null}>Örnek marketlere dön</SwitchArea></p>;
  }
  const dates = catalog.markets.flatMap((m) => m.pricedAt ?? []).sort();
  if (!dates.length) return null;
  // Marketlerin fiyatı ayrı günlerde gelebilir: en eskisi yazılır
  const date = new Date(dates[0]).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' });
  const sources = [...new Set(catalog.markets.flatMap((m) => m.source ?? []))];
  return (
    <p className="note">
      {now && isStale(dates[0], now) ? `Bazı fiyatlar güncel değil, en eskisi ${date} tarihli.` : `Fiyatlar ${date} ve sonrası.`} Kaynak: {sources.join(', ')}. Bölge: {state.area ?? currentArea()}. Son fiyatı market belirler.
    </p>
  );
}

/** Marketin kendi fiyat tarihi ve kaynağı. Yalnızca kayıtlı sepet okunduktan sonra çizilir, saat farkı oluşmaz */
export function PriceDate({ market, named }: { market: Market; named?: boolean }) {
  // Sayfanın başındaki "Örnek" etiketi her satırda yinelenmez
  if (catalog.isSample || inIzmir()) return null;
  return <small className="pdate">{named && `${market.name}: `}{priceDateText(market, catalog.isSample)}</small>;
}

/** Birden çok bölge varsa görünür. Bölge değişince marketler, fiyatlar ve teslimat kuralları değişir */
export function AreaPicker() {
  const { state, goTo, moving } = useMakul();
  if (allAreas.length < 2) return null;
  return (
    <label className="area">
      Bölgen
      <span>
        <select
          disabled={moving}
          value={moving ? IZMIR : state.area ?? fullCatalog.areas[0]}
          onChange={(e) => goTo(e.target.value)}
        >
          {allAreas.map((a) => <option key={a} value={a}>{a === IZMIR ? 'İzmir, gerçek fiyat' : a}</option>)}
        </select>
      </span>
    </label>
  );
}

/** Fiyatını bilmediğimiz ürünler toplama girmez. Toplam eksiksiz sanılmasın */
export function UnpricedNote({ cart }: { cart: CartLine[] }) {
  const names = cart.filter((x) => !engine.hasPrice(x.product)).map((x) => catalog.products[x.product].name);
  if (!names.length) return null;
  return <p className="miss">Fiyatını bilmediğimiz ürünler: {names.join(', ')}. Toplamlara eklenmedi.</p>;
}
