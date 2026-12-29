'use client';

import { useEffect, useState } from 'react';
import { catalog, engine, type CartLine } from '@/lib/makul';
import { isStale } from '@/lib/makul/price-feed';

/** Hangi veriyle çalıştığımızı her sayfada söyler: örnek mi, gerçekse kimin, ne zamanın ve nerenin */
export function DataNotice() {
  const [stale, setStale] = useState(false);
  useEffect(() => setStale(Boolean(catalog.pricedAt && isStale(catalog.pricedAt))), []);
  if (catalog.isSample) return <p className="note">Örnek veriler: marketler, fiyatlar ve teslimat kuralları gerçek değildir.</p>;
  if (!catalog.pricedAt) return null;
  const date = new Date(catalog.pricedAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' });
  return (
    <p className="note">
      {stale ? `Fiyatlar güncel değil, ${date} tarihli.` : `Fiyatlar ${date} tarihli.`} Kaynak: {catalog.source}. Teslimat bölgesi: {catalog.area}. Son fiyatı market belirler.
    </p>
  );
}

/** Fiyatını bilmediğimiz ürünler toplama girmez. Toplam eksiksiz sanılmasın */
export function UnpricedNote({ cart }: { cart: CartLine[] }) {
  const names = cart.filter((x) => !engine.hasPrice(x.product)).map((x) => catalog.products[x.product].name);
  if (!names.length) return null;
  return <p className="miss">Fiyatını bilmediğimiz ürünler: {names.join(', ')}. Toplamlara eklenmedi.</p>;
}
