'use client';

import { useMemo } from 'react';
import { catalog, engine, formatAmount, recipes, tlRound, type CartLine, type Meal } from '@/lib/makul';
import { isKnownToContain, mealWarnings } from '@/lib/makul/allergens';
import { leftoverIdeas } from '@/lib/makul/leftovers';
import { WarningText } from './Allergens';
import { useMakul } from './MakulProvider';

interface Props {
  meals: Meal[];
  cart: CartLine[];
  /** Elle eklenenler. Verilmezse sepetinki kullanılır */
  extra?: Record<string, number>;
  servings: number;
  swaps?: string[];
  onAdd: (meal: Meal) => void;
}

/** Paketlerden artacak malzemeyi kullanan yemekler */
export function Leftovers({ meals, cart, extra, servings, swaps, onAdd }: Props) {
  const { state, notify } = useMakul();
  const { atHome, allergens } = state;
  const added = extra ?? state.extra;
  const ideas = useMemo(
    () => leftoverIdeas(engine, { meals, cart, extra: added, atHome, servings, swaps, allow: (m) => !isKnownToContain(engine, m, allergens) }),
    [meals, cart, added, atHome, servings, swaps, allergens],
  );
  if (!ideas.length) return null;
  return (
    <section>
      <h2>Artanı değerlendir</h2>
      <p className="sub">Paketlerden artacak malzemeyi kullanan yemekler, {servings} kişilik.</p>
      <ul className="li">
        {ideas.map((x) => {
          const meal: Meal = { recipe: x.recipe, servings, swaps: swaps ?? [] };
          return (
            <li key={x.recipe}>
              <div className="nm">
                {recipes[x.recipe].name}
                <small>
                  Artan {x.uses.slice(0, 3).map((u) => `${catalog.products[u.product].name.toLocaleLowerCase('tr')} (${formatAmount(catalog, u.product, u.amount)})`).join(', ')} kullanılır.{' '}
                  {x.added >= 0.5 ? `Sepete yaklaşık ${tlRound(x.added)} ekler.` : 'Yeni ürün almak gerekmez.'}
                </small>
                <WarningText warnings={mealWarnings(engine, meal, allergens)} />
              </div>
              <button
                type="button"
                className="o"
                aria-label={`${recipes[x.recipe].name} ekle`}
                onClick={() => {
                  onAdd(meal);
                  notify(`${recipes[x.recipe].name} eklendi`);
                }}
              >
                Ekle
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
