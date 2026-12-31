import type { Engine } from './engine';
import type { Meal } from './types';

/**
 * 100 gram çiğ ürün için [kcal, protein g, karbonhidrat g, yağ g].
 * Kaynak: USDA FoodData Central, SR Legacy (Nisan 2018), kamu malı (CC0), https://fdc.nal.usda.gov
 * Satır sonundaki sayı kaydın FDC numarasıdır. Türkiye'deki ürünün değeri farklı olabilir.
 */
const PER_100G: Record<string, [number, number, number, number]> = {
  patlican: [25, 1, 5.9, 0.2], // 169228 Eggplant, raw
  domates: [18, 0.9, 3.9, 0.2], // 170457 Tomatoes, red, ripe, raw, year round average
  biber: [20, 0.9, 4.6, 0.2], // 170427 Peppers, sweet, green, raw
  sogan: [40, 1.1, 9.3, 0.1], // 170000 Onions, raw
  patates: [77, 2, 17.5, 0.1], // 170026 Potatoes, flesh and skin, raw
  havuc: [41, 0.9, 9.6, 0.2], // 170393 Carrots, raw
  ispanak: [23, 2.9, 3.6, 0.4], // 168462 Spinach, raw
  pirasa: [61, 1.5, 14.2, 0.3], // 169246 Leeks, (bulb and lower leaf-portion), raw
  salatalik: [15, 0.7, 3.6, 0.1], // 168409 Cucumber, with peel, raw
  limon: [29, 1.1, 9.3, 0.3], // 167746 Lemons, raw, without peel
  elma: [52, 0.3, 13.8, 0.2], // 171688 Apples, raw, with skin
  maydanoz: [36, 3, 6.3, 0.8], // 170416 Parsley, fresh
  sarimsak: [149, 6.4, 33.1, 0.5], // 169230 Garlic, raw
  kiyma: [254, 17.2, 0, 20], // 174036 Beef, ground, 80% lean meat / 20% fat, raw
  kusbasi: [215, 20, 0, 14.4], // 169483 Beef, composite of trimmed retail cuts, separable lean and fat, trimmed to 1/8" fat, all grades, raw
  gogus: [120, 22.5, 0, 2.6], // 171077 Chicken, broiler or fryers, breast, skinless, boneless, meat only, raw
  but: [214, 16.4, 0.2, 15.9], // 172378 Chicken, broilers or fryers, leg, meat and skin, raw
  yumurta: [143, 12.6, 0.7, 9.5], // 171287 Egg, whole, raw, fresh
  yogurt: [61, 3.5, 4.7, 3.2], // 171284 Yogurt, plain, whole milk
  sut: [61, 3.1, 4.8, 3.2], // 171265 Milk, whole, 3.25% milkfat, with added vitamin D
  peynir: [265, 14.2, 3.9, 21.5], // 173420 Cheese, feta
  tereyag: [717, 0.8, 0.1, 81.1], // 173430 Butter, without salt
  kmercimek: [358, 23.9, 63.1, 2.2], // 174284 Lentils, pink or red, raw
  ymercimek: [352, 24.6, 63.4, 1.1], // 172420 Lentils, raw
  fasulye: [333, 23.4, 60.3, 0.8], // 175202 Beans, white, mature seeds, raw
  nohut: [378, 20.5, 63, 6], // 173756 Chickpeas (garbanzo beans, bengal gram), mature seeds, raw
  pirinc: [360, 6.6, 79.3, 0.6], // 168879 Rice, white, medium-grain, raw, enriched
  bulgur: [342, 12.3, 75.9, 1.3], // 170688 Bulgur, dry
  makarna: [371, 13, 74.7, 1.5], // 169736 Pasta, dry, enriched
  un: [364, 10.3, 76.3, 1], // 169761 Wheat flour, white, all-purpose, unenriched
  salca: [82, 4.3, 18.9, 0.5], // 170459 Tomato products, canned, paste, without salt added
  yag: [884, 0, 0, 100], // 171025 Oil, sunflower, linoleic, (approx. 65%)
  zeytinyagi: [884, 0, 0, 100], // 171413 Oil, olive, salad or cooking
  tuz: [0, 0, 0, 0], // 173468 Salt, table
  pul: [318, 12, 56.6, 17.3], // 170932 Spices, pepper, red or cayenne
  soya: [53, 8.1, 4.9, 0.6], // 174277 Soy sauce made from soy and wheat (shoyu)
  seker: [387, 0, 100, 0], // 169655 Sugars, granulated
  ekmek: [272, 10.8, 51.9, 2.4], // 172675 Bread, french or vienna (includes sourdough)
  kabak: [17, 1.2, 3.1, 0.3], // 169291 Squash, summer, zucchini, includes skin, raw
  tfasulye: [31, 1.8, 7, 0.2], // 169961 Beans, snap, green, raw
  lahana: [25, 1.3, 5.8, 0.1], // 169975 Cabbage, raw
  karnabahar: [25, 1.9, 5, 0.3], // 169986 Cauliflower, raw
  mantar: [22, 3.1, 3.3, 0.3], // 169251 Mushrooms, white, raw
  barbunya: [335, 23, 60, 1.2], // 175189 Beans, cranberry (roman), mature seeds, raw
  irmik: [360, 12.7, 72.8, 1.1], // 168933 Semolina, unenriched
  sehriye: [371, 13, 74.7, 1.5], // 169736 Pasta, dry, enriched (en yakın kayıt)
  cay: [0, 0, 0, 0], // demlenmiş şekersiz çay yok sayılır
};

/**
 * Bir birimin (kg, L, adet, baş, demet) yenen kısmının yaklaşık gramı. Yazmayanlar 1000 gramdır.
 * Bunlar USDA değeri değil, bizim varsayımımız. Tavuk butta kemik payı düşülür.
 */
const GRAMS_PER_UNIT: Record<string, number> = { yumurta: 50, ekmek: 200, sarimsak: 50, maydanoz: 50, but: 730, sut: 1030, yag: 920, zeytinyagi: 915, soya: 1080 };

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
