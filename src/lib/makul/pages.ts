import content from '@/content/pages.json';
import type { Engine } from './engine';
import { nutritionPerPerson } from './nutrition';
import { recipes } from './recipes';
import type { Meal, Recipe } from './types';

interface Rule { main?: boolean; suggest?: boolean; with?: string[]; without?: string[]; minProtein?: number }
interface Collection { slug: string; title: string; intro: string; ids?: string[]; rule?: Rule }
export interface Menu {
  slug: string;
  title: string;
  intro: string;
  servings: number;
  /** Her akşamın yemekleri. Haftalık menülerde tek yemek vardır */
  days: string[][];
  iftar: boolean;
}

export const collections: Collection[] = content.collections;
export const menus: Menu[] = [
  ...content.weeklyMenus.map((m) => ({ ...m, days: m.days.map((d) => [d]), iftar: false })),
  { ...content.iftarMenus, iftar: true },
];

export const recipeBySlug = (slug: string): Recipe | undefined => Object.values(recipes).find((r) => r.slug === slug);
export const mealOf = (recipe: string, servings = 4): Meal => ({ recipe, servings, swaps: [] });

export function dishesOf(engine: Engine, { ids, rule = {} }: Collection): Recipe[] {
  if (ids) return ids.map((id) => recipes[id]);
  const has = (r: Recipe, list: string[]) => list.some((p) => p in r.ingredients);
  return Object.values(recipes).filter(
    (r) =>
      (rule.main === undefined || r.main === rule.main) &&
      (rule.suggest === undefined || r.suggest === rule.suggest) &&
      (!rule.with || has(r, rule.with)) &&
      (!rule.without || !has(r, rule.without)) &&
      (!rule.minProtein || nutritionPerPerson(engine, mealOf(r.id)).protein >= rule.minProtein),
  );
}

/** En çok ortak malzemesi olan yemekler. Soğan gibi her yemekte olan malzeme az sayılır */
export function relatedTo(recipe: Recipe, count = 4): Recipe[] {
  const all = Object.values(recipes);
  const weight = (p: string) => 1 / all.filter((r) => p in r.ingredients).length;
  const score = (r: Recipe) => Object.keys(recipe.ingredients).reduce((t, p) => t + (p in r.ingredients ? weight(p) : 0), 0);
  return all.filter((r) => r !== recipe).sort((a, b) => score(b) - score(a)).slice(0, count);
}

/** Bir menünün bütün yemekleri için toplam malzeme */
export function totalAmounts(engine: Engine, meals: Meal[]): [product: string, amount: number][] {
  const need = new Map<string, number>();
  for (const i of meals.flatMap(engine.ingredientsOf)) need.set(i.product, (need.get(i.product) ?? 0) + i.amount);
  return [...need];
}

export const PATHS = [
  ...Object.values(recipes).map((r) => `/yemek/${r.slug}`),
  ...collections.map((c) => `/yemekler/${c.slug}`),
  ...menus.map((m) => `/menu/${m.slug}`),
];
