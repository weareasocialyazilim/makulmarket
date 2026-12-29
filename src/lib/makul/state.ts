import { isAllergen, type AllergenId } from './allergens';
import { clampServings } from './engine';
import { restoreOwnDish } from './dish-draft';
import type { Catalog, CategoryId, Meal, Plan, Recipe } from './types';

/** Market seçildiği andaki sepet. Fiyat saklanmaz: geri gelince güncel fiyatla hesaplanır */
export interface PastBasket {
  at: number;
  /** Haftalık plandaki yemekler de buradadır, geri getirmek yeni planı bozmaz */
  meals: Meal[];
  extra: Record<string, number>;
  atHome: string[];
}

const DAY = 24 * 60 * 60 * 1000;
const MAX_PAST = 4;

/** Sepeti geçmişe yazar. Aynı gün yeniden seçilen sepet öncekinin yerine geçer */
export function remember(history: PastBasket[], basket: PastBasket): PastBasket[] {
  const sameDay = (x: PastBasket) => new Date(x.at).toDateString() === new Date(basket.at).toDateString();
  return [basket, ...history.filter((x) => !sameDay(x))].slice(0, MAX_PAST);
}

/** Tarayıcıda saklanan her şey: sepet, plan ve tercihler */
export interface AppState {
  query: string;
  servings: number;
  /** Aranan ama henüz sepete eklenmeyen yemekler */
  draft: Meal[];
  meals: Meal[];
  plan: Plan;
  /** Elle yapılan artırma ve azaltmalar, paket sayısı */
  extra: Record<string, number>;
  atHome: string[];
  category: CategoryId | 'hepsi';
  delivery: boolean;
  /** Market kimliğine göre seçilen teslimat seçeneği */
  picked: Record<string, number>;
  /** Seçilen market kimliği, 'split' ya da hiçbiri */
  choice: string | null;
  ticked: string[];
  /** Sağlık verisi sayılır: yalnızca bu cihazda kalır, sunucuya gönderilmez */
  allergens: AllergenId[];
  /** Geçmiş sepetler, yenisi başta */
  history: PastBasket[];
}

export const initialState = (): AppState => ({
  query: '',
  servings: 4,
  draft: [],
  meals: [],
  plan: {
    inCart: false,
    servings: 4,
    budget: 1500,
    days: ['karniyarik', 'mercimek', 'sote', 'fasulye', 'makarna', 'ispanak', 'izmir'],
    swaps: [],
    log: null,
  },
  extra: {},
  atHome: ['yag', 'tuz', 'pul'],
  category: 'hepsi',
  delivery: true,
  picked: {},
  choice: null,
  ticked: [],
  allergens: [],
  history: [],
});

const obj = (x: unknown): Record<string, unknown> =>
  x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {};
const arr = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);

/** Eski ya da bozuk kayıtları ayıklar: silinmiş bir ürün veya tarif siteyi çökertmesin */
export function restoreState(raw: unknown, catalog: Catalog, recipes: Record<string, Recipe>): AppState {
  const base = initialState();
  const s = obj(raw);
  const isProduct = (x: unknown): x is string => typeof x === 'string' && Object.hasOwn(catalog.products, x);
  const isRecipe = (x: unknown): x is string => typeof x === 'string' && Object.hasOwn(recipes, x);
  const productList = (x: unknown, fallback: string[]) => (Array.isArray(x) ? x.filter(isProduct) : fallback);
  const mealList = (x: unknown): Meal[] =>
    arr(x).map(obj).flatMap((m): Meal[] => {
      const rest = { servings: clampServings(Number(m.servings)), swaps: productList(m.swaps, []) };
      const own = m.own ? restoreOwnDish(m.own, catalog) : null;
      return own ? [{ recipe: '', own, ...rest }] : isRecipe(m.recipe) ? [{ recipe: m.recipe, ...rest }] : [];
    });
  const extraOf = (x: unknown) =>
    Object.fromEntries(
      Object.entries(obj(x)).filter((e): e is [string, number] => isProduct(e[0]) && Number.isInteger(e[1]) && e[1] !== 0),
    );
  const p = obj(s.plan);
  const days = Array.isArray(p.days) && p.days.length === 7 ? p.days.map((d) => (isRecipe(d) ? d : null)) : base.plan.days;
  const budget = Number(p.budget);
  const choice = typeof s.choice === 'string' && (s.choice === 'split' || catalog.markets.some((m) => m.id === s.choice));

  return {
    query: typeof s.query === 'string' ? s.query.slice(0, 200) : '',
    servings: s.servings ? clampServings(Number(s.servings)) : base.servings,
    draft: mealList(s.draft),
    meals: mealList(s.meals),
    plan: {
      inCart: p.inCart === true,
      servings: p.servings ? clampServings(Number(p.servings)) : base.plan.servings,
      budget: Number.isFinite(budget) && budget > 0 ? budget : base.plan.budget,
      days,
      swaps: productList(p.swaps, []),
      log: null,
    },
    extra: extraOf(s.extra),
    atHome: productList(s.atHome, base.atHome),
    category: ['sebze', 'et', 'sut', 'bakliyat', 'temel', 'ev'].includes(s.category as string)
      ? (s.category as CategoryId)
      : 'hepsi',
    delivery: s.delivery !== false,
    picked: Object.fromEntries(
      Object.entries(obj(s.picked)).filter((e): e is [string, number] => Number.isInteger(e[1])),
    ),
    choice: choice ? (s.choice as string) : null,
    ticked: productList(s.ticked, []),
    allergens: arr(s.allergens).filter(isAllergen),
    history: arr(s.history)
      .map(obj)
      .filter((h) => Number.isFinite(h.at) && (h.at as number) > 0 && (h.at as number) < Date.now() + DAY)
      .map((h) => ({ at: h.at as number, meals: mealList(h.meals), extra: extraOf(h.extra), atHome: productList(h.atHome, []) }))
      .filter((h) => h.meals.length || Object.keys(h.extra).length)
      .slice(0, MAX_PAST),
  };
}
