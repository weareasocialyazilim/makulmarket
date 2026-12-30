'use client';

import Link from 'next/link';
import { catalog, formatCount, inIzmir, shelfPrice, unitPrice } from '@/lib/makul';
import { isShelfId } from '@/lib/makul/matching';
import { ProductWarning } from './Allergens';
import { PlusIcon } from './icons';
import { Money } from './Money';
import { Picture } from './Picture';
import { LinkWait } from './Waiting';
import { useMakul } from './MakulProvider';
import { Stepper } from './Stepper';

const sentence = (s: string) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
/** Boyun sayısı ve birimi ayrı satıra düşmesin; tartılı ürünün adındaki "kg" fazladır */
export const keepSize = (name: string) => name.replace(/ kg$/i, (s, at: number) => (/\d/.test(name[at - 1]) ? '\u00a0kg' : '')).replace(/(\d) (?=[^\d\s]+$)/, '$1\u00a0');

/** Sepete ekleme düğmesi, ürün sepetteyse miktarı */
export function AddButton({ id, big }: { id: string; big?: boolean }) {
  const { cart, changeCount } = useMakul();
  const p = catalog.products[id];
  const count = cart.find((x) => x.product === id)?.count;
  if (count) return <Stepper label={p.name} value={formatCount(catalog, id, count)} onChange={(d) => changeCount(id, d)} />;
  return big ? (
    <button type="button" className="b" onClick={() => changeCount(id, 1)}>Sepete ekle</button>
  ) : (
    <button type="button" className="ib" onClick={() => changeCount(id, 1)} aria-label={`${p.name} ekle`}><PlusIcon /></button>
  );
}

/** Raf kartı: fotoğraf, fiyat, ad. Kartın her yeri ürünü açar, artı düğmesi sepete ekler */
export function ProductCard({ id }: { id: string }) {
  const p = catalog.products[id];
  const known = p.prices.filter((x): x is number => x != null);
  const low = Math.min(...known);
  const facts = [
    // Marketten gelen adda boy zaten yazar
    !p.packLabel ? 'Kilosu' : !isShelfId(p.id) && p.packLabel,
    known.length > 0 && unitPrice(p, low),
  ].filter(Boolean);
  const only = known.length === 1 && !inIzmir() && `Yalnızca ${catalog.markets[p.prices.findIndex((x) => x != null)].name}`;
  return (
    <li>
      <div className="top">
        <Picture product={p} size="card" />
        <AddButton id={id} />
      </div>
      <span className={`pr ${known.length ? '' : 'none'}`}>{known.length ? <Money value={shelfPrice(p, low)} /> : inIzmir() ? 'Listede yok' : 'Fiyatı bilinmiyor'}</span>
      <div className="nm">
        <Link href={`/urun/${id}`}>{keepSize(p.name)}<LinkWait /></Link>
        {facts.length > 0 && <small>{sentence(facts.join(', '))}</small>}
        {inIzmir() && p.titles?.[0] && <small>{p.titles[0]}</small>}
        {only && <small>{only}</small>}
        <ProductWarning id={id} />
      </div>
    </li>
  );
}
