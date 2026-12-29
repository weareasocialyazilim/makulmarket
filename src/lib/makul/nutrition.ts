import type { Engine } from './engine';
import type { Meal } from './types';

/** 100 gram (ya da 100 ml) çiğ ürün için yaklaşık [kcal, protein g, karbonhidrat g, yağ g] */
const PER_100G: Record<string, [number, number, number, number]> = {
  patlican: [25, 1, 6, 0.2], domates: [18, 0.9, 3.9, 0.2], biber: [30, 1, 6, 0.2], sogan: [40, 1.1, 9.3, 0.1], patates: [77, 2, 17, 0.1], havuc: [41, 0.9, 9.6, 0.2],
  ispanak: [23, 2.9, 3.6, 0.4], pirasa: [61, 1.5, 14.2, 0.3], salatalik: [15, 0.7, 3.6, 0.1], limon: [29, 1.1, 9.3, 0.3], elma: [52, 0.5, 14, 0.2], maydanoz: [36, 3, 6.3, 0.8],
  sarimsak: [149, 6.4, 33.1, 0.5], kiyma: [250, 18, 0, 20], kusbasi: [200, 20, 0, 13], gogus: [120, 22.5, 0, 2.6], but: [180, 17, 0, 12],
  yumurta: [143, 12.6, 0.7, 9.5], yogurt: [66, 3.8, 4.7, 3.5], sut: [61, 3.2, 4.8, 3.3], peynir: [265, 14, 3, 21], tereyag: [717, 0.9, 0.1, 81],
  kmercimek: [352, 24, 60, 1.5], ymercimek: [352, 24, 60, 1.1], fasulye: [333, 23, 60, 0.9], nohut: [378, 20, 63, 6], pirinc: [360, 7, 79, 0.7],
  bulgur: [342, 12, 76, 1.3], makarna: [350, 12, 72, 1.5], un: [364, 10, 76, 1], salca: [82, 4.3, 18.9, 0.5], yag: [884, 0, 0, 100], zeytinyagi: [884, 0, 0, 100],
  tuz: [0, 0, 0, 0], pul: [280, 12, 56, 14], cay: [0, 0, 0, 0], seker: [387, 0, 100, 0], ekmek: [265, 9, 49, 3.2],
};

/** Taneyle ölçülen ürünlerin yaklaşık gramı */
const GRAMS_PER_UNIT: Record<string, number> = { yumurta: 55, ekmek: 200, sarimsak: 50, maydanoz: 50 };

export interface Nutrition {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

/** Kişi başı yaklaşık değerler. Pişirme kayıpları ve tabakta kalan yağ hesaba katılmaz */
export function nutritionPerPerson(engine: Engine, meal: Meal): Nutrition {
  const total = [0, 0, 0, 0];
  for (const { product, amount } of engine.ingredientsOf(meal)) {
    const grams = amount * (GRAMS_PER_UNIT[product] ?? 1000);
    PER_100G[product]?.forEach((v, i) => (total[i] += (v * grams) / 100));
  }
  const [kcal, protein, carbs, fat] = total.map((x) => x / meal.servings);
  return { kcal: Math.round(kcal / 10) * 10, protein: Math.round(protein), carbs: Math.round(carbs), fat: Math.round(fat) };
}

export const hasNutrition = (product: string) => Object.hasOwn(PER_100G, product);
