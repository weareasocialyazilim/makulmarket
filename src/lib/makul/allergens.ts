import { normalize, type Engine } from './engine';
import { isShelfId } from './matching';
import { isFood, type Meal, type Product } from './types';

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
  soya: ['soya', 'gluten'], // soya sosu çoğunlukla buğdayla yapılır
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

/** Markalı ürünün adındaki ipuçları. İçindekiler listesi değildir, bu yüzden yalnızca "içerebilir" der */
const IN_TITLE: [AllergenId, RegExp][] = [
  ['gluten', / (soya sosu|un|unu|bugday|makarna|eriste|manti|ekmek|ekmegi|biskuvi|kraker|gofret|kek|pizza|borek|yufka|milfoy|irmik|bulgur|sehriye|yulaf|gevregi|kroket|corba)/],
  ['sut', / (sut|yogurt|peynir|kasar|labne|tereyag|ayran|kefir|dondurma|cikolata|gofret|borek|pizza|puding)/],
  ['yumurta', / (yumurta|mayonez|kek|eriste|manti)/],
  ['yerfistigi', / (yer fistig|fistikli)/],
  ['kuruyemis', / (findik|ceviz|badem|fistik|kaju|cikolata)/],
  ['susam', / (susam|tahin)/],
  ['soya', / (soya|sucuk|salam|sosis|cikolata)/],
  ['balik', / (balik|baligi|somon|levrek|hamsi)/],
  ['kabuklu', / (karides|yengec)/],
  ['yumusakca', / (midye|kalamar)/],
  ['hardal', / (hardal|mayonez|sosis)/],
  ['kereviz', / kereviz/],
];

/** Raftaki ürün: temel ürünün bilinen uyarıları ve adındaki ipuçları */
export function shelfWarnings(p: Product, selected: AllergenId[]): AllergenWarning[] {
  if (!isShelfId(p.id)) return productWarnings(p.id, selected);
  if (!isFood(p.category)) return [];
  const known = productWarnings(p.staple ?? p.id, selected);
  const title = ` ${normalize(p.name).replace(/[^a-z0-9]+/g, ' ')}`;
  const hinted = selected.filter((a) => !known.some((w) => w.allergen === a) && IN_TITLE.some(([id, re]) => id === a && re.test(title)));
  return [...known, ...hinted.map((allergen): AllergenWarning => ({ allergen, level: 'may' }))];
}
/** Temel üründe malzeme bellidir. Marketten gelen üründe ise içindekiler listesi elimizde yoktur */
export const isShelfFood = (p: Product) => isShelfId(p.id) && isFood(p.category);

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
