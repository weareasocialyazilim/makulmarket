import type { Allow, Engine } from './engine';
import type { CartLine, Meal } from './types';

export interface LeftoverIdea {
  recipe: string;
  /** Paketten artıp bu yemekte kullanılacak miktarlar */
  uses: { product: string; amount: number }[];
  /** Sepete eklenecek paketlerin en düşük fiyatlarla tutarı, teslimat hariç */
  added: number;
}

/** Yemekler yapıldıktan sonra açılmış paketlerde kalacak miktarlar */
export function leftoversOf(engine: Engine, meals: Meal[], cart: CartLine[]): Record<string, number> {
  const need: Record<string, number> = {};
  for (const m of meals) for (const i of engine.ingredientsOf(m)) need[i.product] = (need[i.product] ?? 0) + i.amount;
  return Object.fromEntries(
    cart
      .filter((x) => need[x.product])
      .map((x) => [x.product, x.count * engine.catalog.products[x.product].pack - need[x.product]] as const)
      .filter(([, left]) => left > 1e-6),
  );
}

/** Artan malzemenin en büyük payını kullanan yemekler */
export function leftoverIdeas(
  engine: Engine,
  { meals, cart, extra, atHome, servings, swaps = [], allow = () => true }: {
    meals: Meal[]; cart: CartLine[]; extra: Record<string, number>; atHome: string[]; servings: number; swaps?: string[]; allow?: Allow;
  },
): LeftoverIdea[] {
  const { products } = engine.catalog;
  const left = leftoversOf(engine, meals, cart);
  const cost = (lines: CartLine[]) => lines.reduce((t, x) => t + engine.lowest(x.product) * x.count, 0);
  const now = cost(cart);
  const value = (product: string, amount: number) => (amount / products[product].pack) * engine.lowest(product);

  return Object.values(engine.recipes)
    .filter((r) => r.main && r.suggest && !meals.some((m) => m.recipe === r.id))
    .map((r) => ({ recipe: r.id, servings, swaps }))
    .filter((meal) => engine.isPriced(meal) && allow(meal))
    .map((meal) => {
      const uses = engine
        .ingredientsOf(meal)
        .map((i) => ({ product: i.product, amount: Math.min(i.amount, left[i.product] ?? 0) }))
        .filter((u) => value(u.product, u.amount) >= 1)
        .sort((a, b) => value(b.product, b.amount) - value(a.product, a.amount));
      const total = engine.costPerPerson(meal) * servings;
      const share = uses.reduce((t, u) => t + value(u.product, u.amount), 0) / total;
      return { recipe: meal.recipe, uses, share, added: Math.max(0, cost(engine.buildCart([...meals, meal], extra, atHome)) - now) };
    })
    .filter((x) => x.share >= 0.25)
    .sort((a, b) => b.share - a.share)
    .slice(0, 3)
    .map(({ share: _share, ...idea }) => idea);
}
