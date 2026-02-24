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

  if (/(süt|yarım yağlı süt|tam yağlı süt)/.test(n)) return { kcal: 61, protein: 3.2, carbs: 4.8, fat: 3.3 };
  if (/(yoğurt)/.test(n)) return { kcal: 64, protein: 3.5, carbs: 4.7, fat: 3.3 };
  if (/(yumurta)/.test(n)) return { kcal: 78, protein: 6.3, carbs: 0.6, fat: 5.3 };
  if (/(peynir|labne)/.test(n)) return { kcal: 265, protein: 14, carbs: 3, fat: 21 };
  if (/(makarna)/.test(n)) return { kcal: 157, protein: 5.8, carbs: 30.9, fat: 0.9 };
  if (/(pirinç)/.test(n)) return { kcal: 130, protein: 2.4, carbs: 28.2, fat: 0.3 };
  if (/(domates|salatalık|biber|soğan|patates|elma|muz|avokado)/.test(n)) return { kcal: 30, protein: 1, carbs: 6, fat: 0.2 };
  if (/(tavuk|et|kıyma)/.test(n)) return { kcal: 165, protein: 31, carbs: 0, fat: 3.6 };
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
