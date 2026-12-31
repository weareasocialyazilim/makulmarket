'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { catalog, engine, formatCount, type CartLine } from '@/lib/makul';
import type { PastBasket } from '@/lib/makul/state';
import { ProductWarning } from './Allergens';
import { useMakul } from './MakulProvider';
import { Picture } from './Picture';
import { keepSize } from './ProductRow';

const cartOf = (b: Pick<PastBasket, 'meals' | 'extra' | 'atHome'>) => engine.buildCart(b.meals, b.extra, b.atHome);
const key = (lines: ReturnType<typeof cartOf>) => lines.map((x) => `${x.product}:${x.count}`).join();

/** Daha önce market seçilen sepetler. Şu anki sepetle aynı olan gösterilmez */
export function PastBaskets() {
  const { state, ready, cart, bringBack, notify } = useMakul();
  const router = useRouter();
  if (!ready) return null;
  const past = state.history
    .map((basket) => ({ basket, lines: cartOf(basket) }))
    .filter((x) => x.lines.length && key(x.lines) !== key(cart));
  if (!past.length) return null;

  return (
    <section>
      <h2>Önceki sepetlerin</h2>
      <p className="sub">Güncel fiyatlarla yeniden hesaplanır.</p>
      <ul className="li">
        {past.map(({ basket, lines }) => {
          const day = new Date(basket.at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
          const dishes = basket.meals.map((m) => engine.dishOf(m).name);
          return (
            <li key={basket.at}>
              <div className="nm">
                {day} sepeti
                <small>
                  {lines.length} ürün{dishes.length > 0 && `. ${dishes.slice(0, 3).join(', ')}${dishes.length > 3 ? ` ve ${dishes.length - 3} yemek daha` : ''}`}
                </small>
              </div>
              <button
                type="button"
                className="o"
                aria-label={`${day} sepetini getir`}
                onClick={() => {
                  if (cart.length && !window.confirm(`Şu anki sepetin yerine ${day} sepeti gelsin mi?`)) return;
                  bringBack(basket);
                  notify(`${day} sepeti geri geldi`);
                  router.push('/sepet');
                }}
              >
                {cart.length ? 'Hepsini getir' : 'Getir'}
              </button>
              <Pick day={day} lines={lines} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Eski sepetten yalnızca istenen ürünler şimdiki sepete eklenir */
function Pick({ day, lines }: { day: string; lines: CartLine[] }) {
  const { cart, addItems } = useMakul();
  const [chosen, setChosen] = useState<string[]>([]);
  const inCart = (id: string) => cart.some((x) => x.product === id);
  const adding = lines.filter((x) => chosen.includes(x.product) && !inCart(x.product));
  return (
    <details className="onebyone">
      <summary>Ürünleri tek tek seç</summary>
      <ul>
        {lines.map((x) => {
          const p = catalog.products[x.product];
          const has = inCart(x.product);
          return (
            <li key={x.product}>
              <label className="chk">
                <input
                  type="checkbox"
                  checked={has || chosen.includes(x.product)}
                  disabled={has}
                  onChange={(e) => setChosen(e.target.checked ? [...chosen, x.product] : chosen.filter((id) => id !== x.product))}
                />
                <Picture product={p} size="mini" />
                <span>{keepSize(p.name)}<small>{has ? 'Sepetinde var' : formatCount(catalog, x.product, x.count)}</small></span>
              </label>
              <ProductWarning id={x.product} />
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        className="b"
        disabled={!adding.length}
        aria-label={`${day} sepetinden seçtiklerimi ekle`}
        onClick={() => {
          addItems(Object.fromEntries(adding.map((x) => [x.product, x.count])), `${adding.length} ürün sepete eklendi`);
          setChosen([]);
        }}
      >
        {adding.length ? `Seçtiğin ${adding.length} ürünü ekle` : 'Seçtiklerimi ekle'}
      </button>
    </details>
  );
}
