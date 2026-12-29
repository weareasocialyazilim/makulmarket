import { isAllergen, type AllergenId } from './allergens';
import { clampServings } from './engine';
import type { Catalog, CategoryId, Meal, Plan, Recipe } from './types';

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
    arr(x).map(obj).flatMap((m) =>
      isRecipe(m.recipe)
        ? [{ recipe: m.recipe, servings: clampServings(Number(m.servings)), swaps: productList(m.swaps, []) }]
        : [],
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
    extra: Object.fromEntries(
      Object.entries(obj(s.extra)).filter((e): e is [string, number] => isProduct(e[0]) && Number.isInteger(e[1]) && e[1] !== 0),
    ),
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
  };
}
