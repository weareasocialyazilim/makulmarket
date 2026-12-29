import type { Engine } from './engine';
import type { Meal } from './types';

/*
 * Bu modül yalnızca UYARIR. Bir ürün ya da yemek için asla "alerjensiz" ya da "güvenli" sonucu üretmez:
 * eşleşme yoksa sonuç "bilinmiyor"dur ve ekranda etiketin kontrol edilmesi istenir.
 */

export const ALLERGENS = {
  gluten: 'Gluten',
  sut: 'Süt',
  yumurta: 'Yumurta',
  yerfistigi: 'Yer fıstığı',
  kuruyemis: 'Fındık, ceviz ve benzeri',
  susam: 'Susam',
  soya: 'Soya',
  balik: 'Balık',
  kabuklu: 'Kabuklu deniz ürünleri',
  yumusakca: 'Midye, kalamar ve benzeri',
  hardal: 'Hardal',
  kereviz: 'Kereviz',
  sulfit: 'Sülfit',
  acibakla: 'Acı bakla',
} as const;

export type AllergenId = keyof typeof ALLERGENS;
export const isAllergen = (x: unknown): x is AllergenId => typeof x === 'string' && Object.hasOwn(ALLERGENS, x);

/** Ürünün kendisi gereği içerdiği alerjenler */
const CONTAINS: Record<string, AllergenId[]> = {
  bulgur: ['gluten'], makarna: ['gluten'], un: ['gluten'], irmik: ['gluten'], sehriye: ['gluten'], ekmek: ['gluten'],
  yogurt: ['sut'], sut: ['sut'], peynir: ['sut'], tereyag: ['sut'],
  yumurta: ['yumurta'],
};

/** Sık görülen içerik ya da bulaşma ihtimali. Liste tam değildir */
const MAY_CONTAIN: Record<string, AllergenId[]> = {
  makarna: ['yumurta', 'soya', 'hardal'],
  ekmek: ['sut', 'yumurta', 'susam', 'soya', 'kuruyemis'],
  un: ['soya', 'hardal'],
  irmik: ['soya', 'hardal'],
  sehriye: ['yumurta', 'soya', 'hardal'],
  bulgur: ['soya', 'hardal'],
  kmercimek: ['gluten'], ymercimek: ['gluten'], fasulye: ['gluten'], nohut: ['gluten'], barbunya: ['gluten'], pirinc: ['gluten'],
  pul: ['gluten', 'susam', 'hardal', 'yerfistigi'],
  kiyma: ['gluten', 'soya'],
};

export interface AllergenWarning {
  allergen: AllergenId;
  level: 'contains' | 'may';
}

/** Kullanıcının seçtiği alerjenler için ürünün bilinen uyarıları. Boş liste "yok" değil "bilinmiyor" demektir */
export const productWarnings = (product: string, selected: AllergenId[]): AllergenWarning[] =>
  selected.flatMap((allergen): AllergenWarning[] =>
    CONTAINS[product]?.includes(allergen)
      ? [{ allergen, level: 'contains' }]
      : MAY_CONTAIN[product]?.includes(allergen)
        ? [{ allergen, level: 'may' }]
        : [],
  );

/** Yemeğin (değiştirilen malzemeler dahil) bilinen uyarıları; aynı alerjende kesin olan öne geçer */
export function mealWarnings(engine: Engine, meal: Meal, selected: AllergenId[]): AllergenWarning[] {
  const all = engine.ingredientsOf(meal).flatMap((i) => productWarnings(i.product, selected));
  return selected.flatMap((allergen): AllergenWarning[] => {
    const hits = all.filter((w) => w.allergen === allergen);
    if (!hits.length) return [];
    return [{ allergen, level: hits.some((w) => w.level === 'contains') ? 'contains' : 'may' }];
  });
}

/** Otomatik önerilerde kullanılır: seçili alerjeni içerdiği bilinen yemek önerilmez */
export const isKnownToContain = (engine: Engine, meal: Meal, selected: AllergenId[]) =>
  mealWarnings(engine, meal, selected).some((w) => w.level === 'contains');
