import type { Product } from './types';

const normalizeText = (value: string) =>
  (value || '')
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const toNutritionKey = (value: string) =>
  normalizeText(value)
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const buildDisplayName = (brand?: string, title?: string) => {
  const b = (brand || '').trim();
  const t = (title || '').trim();
  if (!b) return t;
  if (!t) return b;
  return normalizeText(t).startsWith(normalizeText(b)) ? t : `${b} ${t}`;
};

export const inferMarketCategory = (name: string) => {
  const n = normalizeText(name);
  if (/(süt|yoğurt|peynir|yumurta|tereyağ|labne|kahvalt)/.test(n)) return 'Süt & Kahvaltılık';
  if (/(domates|salatalık|elma|muz|sebze|meyve|patates|soğan|biber|limon|avokado)/.test(n)) return 'Meyve & Sebze';
  if (/(makarna|pirinç|un|şeker|çay|yağ|salça|bakliyat|tuz)/.test(n)) return 'Temel Gıda';
  if (/(tavuk|et|kıyma|köfte|balık)/.test(n)) return 'Et & Tavuk';
  if (/(çikolata|bisküvi|cips|kraker|atıştır|kurabiye)/.test(n)) return 'Atıştırmalık';
  return 'Tüm Ürünler';
};

export const isSuspiciousProductText = (value: string) => {
  const v = normalizeText(value);
  if (!v) return true;
  return /(create table|drop table|alter table|insert into|delete from|select \*|grant |revoke )/.test(v);
};

export const inferNutritionFromName = (name: string): Product['nutrition'] => {
  const n = normalizeText(name);
  if (!n) return null;

  // Approximate values per 100g/100ml (or per 1 adet where explicitly item-like)
  if (/(süt|yarım yağlı süt|tam yağlı süt)/.test(n)) return { kcal: 61, protein: 3.2, carbs: 4.8, fat: 3.3 };
  if (/(yoğurt|süzme yogurt|suzme yogurt)/.test(n)) return { kcal: 66, protein: 3.8, carbs: 4.7, fat: 3.5 };
  if (/(yumurta)/.test(n)) return { kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5 };
  if (/(peynir|labne)/.test(n)) return { kcal: 265, protein: 14, carbs: 3, fat: 21 };
  if (/(makarna|spagetti|penne)/.test(n)) return { kcal: 350, protein: 12, carbs: 72, fat: 1.5 };
  if (/(pirinc|pirinç|baldo|basmati|yasmin)/.test(n)) return { kcal: 360, protein: 7, carbs: 79, fat: 0.7 };
  if (/(domates salcasi|salça)/.test(n)) return { kcal: 82, protein: 4.3, carbs: 18.9, fat: 0.5 };
  if (/(domates)/.test(n)) return { kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2 };
  if (/(salatalik|salatalık)/.test(n)) return { kcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1 };
  if (/(sogan|soğan)/.test(n)) return { kcal: 40, protein: 1.1, carbs: 9.3, fat: 0.1 };
  if (/(patates)/.test(n)) return { kcal: 77, protein: 2, carbs: 17, fat: 0.1 };
  if (/(sarimsak|sarımsak)/.test(n)) return { kcal: 149, protein: 6.4, carbs: 33.1, fat: 0.5 };
  if (/(zeytinyagi|zeytinyağı|tereyagi|tereyağı|sivi yag|sıvı yağ|yag|yağ)/.test(n)) return { kcal: 884, protein: 0, carbs: 0, fat: 100 };
  if (/(tavuk)/.test(n)) return { kcal: 165, protein: 31, carbs: 0, fat: 3.6 };
  if (/(kıyma|kiyma|et)/.test(n)) return { kcal: 250, protein: 26, carbs: 0, fat: 15 };
  if (/(un)/.test(n)) return { kcal: 364, protein: 10, carbs: 76, fat: 1 };
  if (/(seker|şeker)/.test(n)) return { kcal: 387, protein: 0, carbs: 100, fat: 0 };
  if (/(limon)/.test(n)) return { kcal: 29, protein: 1.1, carbs: 9.3, fat: 0.3 };
  if (/(avokado)/.test(n)) return { kcal: 160, protein: 2, carbs: 9, fat: 15 };
  if (/(elma|muz)/.test(n)) return { kcal: 52, protein: 0.5, carbs: 14, fat: 0.2 };
  if (/(biber|sebze|meyve)/.test(n)) return { kcal: 30, protein: 1, carbs: 6, fat: 0.2 };
  if (/(çikolata|bisküvi|kurabiye|cips|atıştır)/.test(n)) return { kcal: 500, protein: 6, carbs: 58, fat: 27 };
  if (/(deterjan|sabun|şampuan|temizlik)/.test(n)) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  if (/(bebek maması|devam sütü|aptamil)/.test(n)) return { kcal: 495, protein: 10, carbs: 58, fat: 23 };

  return null;
};

const RECIPE_PRODUCT_ID_TO_NAME: Record<string, string> = {
  p1: 'Süt',
  p2: 'Yumurta',
  p3: 'Peynir',
  p4: 'Domates',
  p5: 'Tereyağı',
  p6: 'Zeytinyağı',
  p7: 'Çikolata',
  p8: 'Soğan',
  p9: 'Kıyma',
  p10: 'Tavuk',
  p11: 'Pirinç',
  p12: 'Makarna',
  p13: 'Domates Salçası',
  p14: 'Sarımsak',
  p15: 'Patates',
  p16: 'Tuz',
  p17: 'Yoğurt',
  p18: 'Et',
  p19: 'Un',
  p20: 'Şeker',
  p21: 'Salatalık',
  p22: 'Limon',
};

export const getRecipeProductNameById = (productId: string): string | null => {
  return RECIPE_PRODUCT_ID_TO_NAME[productId] || null;
};

export function parseVolumeInfo(volumeRaw?: string | null): {
  baseAmount: number;
  unitType: 'kg' | 'L' | 'adet';
  volumeLabel: string;
} {
  const volumeLabel = (volumeRaw || '').trim();
  const lower = volumeLabel.toLocaleLowerCase('tr-TR').replace(',', '.');

  const numberMatch = lower.match(/(\d+(?:\.\d+)?)/);
  const value = numberMatch ? Number(numberMatch[1]) : NaN;

  if (/kg\b/.test(lower)) {
    return { baseAmount: Number.isFinite(value) && value > 0 ? value : 1, unitType: 'kg', volumeLabel };
  }
  if (/\b(gr|g)\b/.test(lower)) {
    const kg = Number.isFinite(value) && value > 0 ? value / 1000 : 1;
    return { baseAmount: kg, unitType: 'kg', volumeLabel };
  }
  if (/\b(lt|l)\b/.test(lower)) {
    return { baseAmount: Number.isFinite(value) && value > 0 ? value : 1, unitType: 'L', volumeLabel };
  }
  if (/\bml\b/.test(lower)) {
    const liters = Number.isFinite(value) && value > 0 ? value / 1000 : 1;
    return { baseAmount: liters, unitType: 'L', volumeLabel };
  }
  if (/adet|paket|kutu|şişe|sise/.test(lower)) {
    const count = Number.isFinite(value) && value > 0 ? value : 1;
    return { baseAmount: count, unitType: 'adet', volumeLabel };
  }

  return { baseAmount: 1, unitType: 'adet', volumeLabel };
}

export function getCartNutritionContribution(product: Product, quantity: number) {
  if (!product.nutrition) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };

  if (product.unitType === 'adet') {
    return {
      kcal: (product.nutrition.kcal || 0) * quantity,
      protein: (product.nutrition.protein || 0) * quantity,
      carbs: (product.nutrition.carbs || 0) * quantity,
      fat: (product.nutrition.fat || 0) * quantity,
    };
  }

  // For kg/L products, nutrition is treated as per 100g / 100ml.
  const perPackMultiplier = Math.max(product.baseAmount, 0) * 10;
  return {
    kcal: (product.nutrition.kcal || 0) * perPackMultiplier * quantity,
    protein: (product.nutrition.protein || 0) * perPackMultiplier * quantity,
    carbs: (product.nutrition.carbs || 0) * perPackMultiplier * quantity,
    fat: (product.nutrition.fat || 0) * perPackMultiplier * quantity,
  };
}
