import { clampServings, normalize } from './engine.ts';
import type { Recipe } from './types.ts';

/*
 * İzmir sebze halinin günlük bülteni. Fiyatlar toptandır: markette ödenecek tutar değildir,
 * bu yüzden İZMAR toplamına eklenmez, ayrı ve "hal fiyatı" adıyla gösterilir.
 */
export const HAL_SOURCE = 'https://acikveri.bizizmir.com/dataset/sebze-ve-meyve-hal-fiyatlari';

/** Ad, ortalama fiyat (TL), birim */
export type HalRow = [name: string, price: number, unit: string];
export interface HalFile {
  /** Bültenin günü, YYYY-AA-GG */
  date: string;
  items: HalRow[];
}

/** Bülteni okur. Biçim değiştiyse ya da bülten yarımsa hata verir */
export function parseHal(json: unknown): HalFile {
  const { BultenTarihi, HalFiyatListesi } = (json ?? {}) as { BultenTarihi?: string; HalFiyatListesi?: Record<string, unknown>[] };
  const date = /^\d{4}-\d{2}-\d{2}/.exec(BultenTarihi ?? '')?.[0];
  if (!date || !Array.isArray(HalFiyatListesi)) throw new Error('Hal bülteninin biçimi değişmiş');
  const items = HalFiyatListesi.flatMap((x): HalRow[] => {
    const name = String(x.MalAdi ?? '').replace(/\s+/g, ' ').trim();
    const price = Number(x.OrtalamaUcret);
    return name && price > 0 ? [[name, price, String(x.Birim ?? '').trim()]] : [];
  });
  if (items.length < 30) throw new Error(`Hal bülteninde yalnızca ${items.length} ürün var`);
  return { date, items };
}

/** Tarif malzemesinin bültendeki adları, tercih sırasıyla. Bülten adları mevsime göre değişiyor */
const NAMES: Record<string, string[]> = {
  biber: ['biber sivri'],
  domates: ['domates sera', 'domates tarla', 'domates diger', 'domates', 'domates salkim'],
  havuc: ['havuc', 'havuc diger'],
  ispanak: ['ispanak'],
  kabak: ['kabak taze', 'kabak sakiz', 'kabak'],
  karnabahar: ['karnabahar'],
  lahana: ['lahana beyaz'],
  limon: ['limon diger', 'limon', 'limon lamas'],
  mantar: ['mantar'],
  maydanoz: ['y maydonoz', 'y maydanoz', 'maydanoz'],
  patates: ['patates diger', 'patates'],
  patlican: ['patlican uzun', 'patlican topan', 'patlican'],
  pirasa: ['pirasa'],
  salatalik: ['salatalik', 'salatalik silor'],
  sarimsak: ['sarimsak kuru', 'sarimsak'],
  sogan: ['sogan kuru', 'sogan'],
  tfasulye: ['fasulye ayse', 'fasulye cali', 'fasulye'],
};
/** Bir baş sarımsak, besin hesabındaki gibi 50 gram sayılır */
const KG_PER_HEAD = 0.05;

export type HalPrices = Record<string, { name: string; price: number }>;

export function halPrices(items: HalRow[]): HalPrices {
  const out: HalPrices = {};
  for (const [id, names] of Object.entries(NAMES)) {
    const unit = id === 'maydanoz' ? 'BAĞ' : 'KG';
    for (const want of names) {
      const hit = items.find(([name, , u]) => u === unit && normalize(name).replace(/[^a-z0-9]+/g, ' ').trim() === want);
      if (!hit) continue;
      out[id] = { name: hit[0], price: hit[1] };
      break;
    }
  }
  return out;
}

export interface HalPart {
  rows: { id: string; name: string; amount: number; cost: number }[];
  total: number;
  /** Bültende de olmayanlar */
  missing: string[];
}

/** İZMAR listesinde bulunmayan malzemelerin hal fiyatıyla karşılığı. Sebze tartıyla alındığı için gereken miktar sayılır */
export function halPart(recipe: Recipe, servings: number, ids: string[], prices: HalPrices): HalPart {
  const rows = ids.filter((id) => prices[id]).map((id) => {
    const amount = (recipe.ingredients[id] * clampServings(servings)) / 4;
    const quantity = id === 'sarimsak' ? amount * KG_PER_HEAD : amount;
    return { id, name: prices[id].name, amount, cost: Math.round(quantity * prices[id].price * 100) / 100 };
  });
  return { rows, total: Math.round(rows.reduce((t, r) => t + r.cost, 0) * 100) / 100, missing: ids.filter((id) => !prices[id]) };
}
