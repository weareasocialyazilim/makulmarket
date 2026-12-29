'use client';

import { useRouter } from 'next/navigation';
import { engine } from '@/lib/makul';
import type { PastBasket } from '@/lib/makul/state';
import { useMakul } from './MakulProvider';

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
                Getir
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
