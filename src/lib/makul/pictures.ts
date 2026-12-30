import { normalize } from './engine';
import kinds from './pictures.json';
import type { CategoryId, Product } from './types';

/*
 * Ürün görselleri temsilidir: markayı ya da paketi değil, ürünün türünü gösterir.
 * Fotoğraf yalnızca aynı reyondaki ürüne verilir, emin olunamayan ürün fotoğrafsız kalır.
 */
type Kind = { id: string; category: string; words: string[]; /** Fotoğrafın uymadığı çeşitler: portakal suyu fotoğrafı vişne suyuna konmaz */ except?: string[] };
const byCategory = new Map<string, [string, string][]>();
for (const k of kinds as Kind[]) {
  const list = byCategory.get(k.category) ?? [];
  for (const w of k.words) list.push([` ${normalize(w)} `, k.id]);
  byCategory.set(k.category, list);
}
// "Laktozsuz süt" önce, "süt" sonra denenir
for (const list of byCategory.values()) list.sort((a, b) => b[0].length - a[0].length);
const ids = new Set((kinds as Kind[]).map((k) => k.id));
const except = new Map((kinds as Kind[]).map((k) => [k.id, (k.except ?? []).map((x) => ` ${normalize(x)}`)]));

export const hasPictures = ids.size > 0;

export function pictureOf(p: Pick<Product, 'id' | 'name' | 'category' | 'staple'>): string | null {
  const own = [p.id, p.staple].find((x) => x && ids.has(x));
  const name = ` ${normalize(p.name).replace(/[^a-z0-9%]+/g, ' ').trim()} `;
  const found = own ?? byCategory.get(p.category)?.find(([w]) => name.includes(w))?.[1];
  return found && !except.get(found)?.some((x) => name.includes(x)) ? `/gorsel/${found}.webp` : null;
}

/** Reyon düğmesinde görünen fotoğraf */
const FACE: Record<CategoryId, string> = {
  sebze: 'domates', et: 'gogus', sut: 'peynir', bakliyat: 'kmercimek', temel: 'zeytinyagi', atistirmalik: 'cikolata',
  icecek: 'su', donuk: 'bezelye', ev: 'kagit', kisisel: 'dismacunu', bebek: 'bebekbezi', evcil: 'kedimamasi',
};
export const pictureOfCategory = (c: CategoryId) => (ids.has(FACE[c]) ? `/gorsel/${FACE[c]}.webp` : null);
