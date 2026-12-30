import { normalize } from './engine.ts';
import type { CategoryId } from './types';

/*
 * Aynı ürünü farklı marketlerde bulur. Önce barkoda, sonra marka + ad + boya bakar.
 * İki farklı ürünü birleştirmek yanlış fiyat göstermek demektir; emin olunmayan ürün ayrı kalır.
 */

/** Bir marketin tek bir ürünü, kaynaktan geldiği hâliyle */
export interface Listing {
  market: string;
  /** Marketin kendi ürün kodu */
  sku: string;
  title: string;
  brand?: string;
  /** Barkod (EAN-8, UPC-12, EAN-13, GTIN-14) */
  gtin?: string;
  category: CategoryId;
  price: number;
  /** Boy adın içinde yazıyorsa gerekmez */
  size?: { amount: number; unit: Size['unit'] };
  /** true: tartıyla satılır, fiyat `size` miktarının fiyatıdır */
  weighed?: boolean;
  url?: string;
  staple?: string;
}

export interface Size {
  amount: number;
  unit: 'kg' | 'L' | 'adet';
  /** Çoklu paketteki parça sayısı: 6 x 200 ml, tek 1,2 L ile aynı ürün değildir */
  pieces: number;
}

export interface Group {
  id: string;
  by: 'barkod' | 'ad' | 'tek';
  size: Size;
  listings: Listing[];
}

const UNITS: Record<string, [Size['unit'], number]> = {
  kg: ['kg', 1], kilo: ['kg', 1], g: ['kg', 0.001], gr: ['kg', 0.001], gram: ['kg', 0.001],
  l: ['L', 1], lt: ['L', 1], litre: ['L', 1], ml: ['L', 0.001], cl: ['L', 0.01],
};
const NUM = '(\\d+(?:[.,]\\d+)?)';
const UNIT = '(kg|kilo|gram|gr|g|litre|lt|ml|cl|l)(?![a-z])';
const MULTI = new RegExp(`(?<![\\d.,])(\\d+) ?(?:x|\\*|×|['’]?l[iu])(?: paket)? ?${NUM} ?${UNIT}`);
const MULTI_AFTER = new RegExp(`${NUM} ?${UNIT} ?(?:x|\\*|×) ?(\\d+)(?!\\d)`);
const SINGLE = new RegExp(`(?<![\\d.,])${NUM} ?${UNIT}`);
const COUNT = /(?<![\d.,])(\d+) ?(?:['’]?l[iu]|adet|rulo|yaprak|tablet|yikama)(?![a-z])/;

const num = (s: string) => Number(s.replace(',', '.'));
const round = (x: number) => Math.round(x * 1e4) / 1e4;

/** Ürün adındaki boyu okur. `rest`: boy çıkarılmış ad. Boy yoksa null */
export function parseSize(title: string): { size: Size; rest: string } | null {
  const t = normalize(title);
  const cut = (m: RegExpExecArray) => `${t.slice(0, m.index)} ${t.slice(m.index + m[0].length)}`;
  const make = (pieces: number, amount: number, unit: string, m: RegExpExecArray) => {
    const [base, scale] = UNITS[unit];
    const total = round(pieces * amount * scale);
    return total > 0 ? { size: { amount: total, unit: base, pieces }, rest: cut(m) } : null;
  };
  let m = MULTI.exec(t);
  if (m) return make(Number(m[1]), num(m[2]), m[3], m);
  m = MULTI_AFTER.exec(t);
  if (m) return make(Number(m[3]), num(m[1]), m[2], m);
  m = SINGLE.exec(t);
  if (m) return make(1, num(m[1]), m[2], m);
  m = COUNT.exec(t);
  return m && Number(m[1]) > 0 ? { size: { amount: Number(m[1]), unit: 'adet', pieces: 1 }, rest: cut(m) } : null;
}

/** Ekrandaki paket yazısı: 500 g, 1,5 L, 6 × 200 ml, 30 adet */
export function sizeLabel({ amount, unit, pieces }: Size): string {
  const n = (x: number) => x.toLocaleString('tr-TR', { maximumFractionDigits: 2 });
  const each = amount / pieces;
  const one = unit === 'adet' ? `${n(each)} adet` : each < 1 ? `${n(each * 1000)} ${unit === 'kg' ? 'g' : 'ml'}` : `${n(each)} ${unit}`;
  return pieces > 1 ? `${pieces} × ${one}` : one;
}

/** Geçerli barkodu 14 haneye tamamlar. Kontrol basamağı tutmayan ve marketin kendi içinde kullandığı kodlar sayılmaz */
export function cleanGtin(raw: unknown, allowInternal = false): string | null {
  const s = String(raw ?? '').replace(/\s/g, '');
  if (!/^(\d{8}|\d{12,14})$/.test(s)) return null;
  const g = s.padStart(14, '0');
  const sum = [...g.slice(0, 13)].reduce((t, c, i) => t + Number(c) * (i % 2 ? 1 : 3), 0);
  if ((10 - (sum % 10)) % 10 !== Number(g[13]) || /^0+$/.test(g)) return null;
  // 2 ile başlayan EAN-13'ü her market kendi tartılı ürünü için kullanır: iki markette aynı kod farklı üründür
  if (!allowInternal && s.length === 13 && s[0] === '2') return null;
  return g;
}

const FILLER = /^(ve|ile|paket|pkt|kutu|sise|pet|adet|net|yeni|kg|x|li|lu)$/;
const words = (s: string) => normalize(s).replace(/[^a-z0-9%]+/g, ' ').split(' ').filter(Boolean);

/** Marka, adın sözcükleri (sırasız) ve boy. Bir sözcük bile farklıysa eşleşmez: "yarım yağlı" ile "tam yağlı" ayrıdır */
function nameKey(l: Listing, size: Size, rest: string): string | null {
  const brand = words(l.brand ?? '');
  const all = words(rest);
  const at = brand.length ? all.findIndex((_, i) => brand.every((b, k) => all[i + k] === b)) : -1;
  const name = (at < 0 ? all : all.filter((_, i) => i < at || i >= at + brand.length)).filter((w) => !FILLER.test(w)).sort().join(' ');
  // Markası bilinmeyen paketli ürün başka marketteki benzeriyle eşleştirilmez. Tartılı ürün (muz, portakal) markasızdır
  if (!name || (!brand.length && !l.weighed)) return null;
  return `${brand.join('')}|${name}|${l.weighed ? 'tarti' : `${size.amount}${size.unit}${size.pieces}`}`;
}

/** Her derlemede aynı kalan kısa kimlik: sepetteki ürün ertesi gün de bulunur */
export function hash(s: string): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
export const isShelfId = (x: unknown): x is string => typeof x === 'string' && /^(g\d{14}|n[a-z0-9]{1,12}|z0[a-z0-9]{1,12})$/.test(x) && x.length > 6;
/** İZMAR listesindeki ürün. Listede barkod yok, kimlik adından üretilir */
export const isIzmarId = (x: string) => x.startsWith('z0') && isShelfId(x);

const sameSize = (a: Size, b: Size) => a.unit === b.unit && a.pieces === b.pieces && Math.abs(a.amount - b.amount) <= 0.02 * Math.max(a.amount, b.amount);

export function matchListings(all: Listing[], o: { allowInternalGtin?: boolean } = {}): { groups: Group[]; skipped: Record<string, number> } {
  const skipped: Record<string, number> = {};
  const skip = (why: string) => void (skipped[why] = (skipped[why] ?? 0) + 1);
  const byGtin = new Map<string, Group & { keys: Set<string> }>();
  /** Ad anahtarı -> bu adı taşıyan barkodlu gruplar */
  const gtinsOf = new Map<string, Set<string>>();
  const later: { l: Listing; size: Size; key: string | null }[] = [];

  for (const l of all) {
    const read = parseSize(l.title);
    const size: Size | undefined = l.size ? { ...l.size, pieces: read?.size.pieces ?? 1 } : read?.size;
    if (!size || !(size.amount > 0)) {
      skip('boyu anlaşılmayan ürün');
      continue;
    }
    const key = nameKey(l, size, read?.rest ?? l.title);
    const gtin = cleanGtin(l.gtin, o.allowInternalGtin);
    if (!gtin || l.weighed) {
      later.push({ l, size, key });
      continue;
    }
    const g = byGtin.get(gtin);
    if (g && !sameSize(g.size, size)) {
      // Barkod aynı, boy farklı: kaynaklardan biri yanlış. Tahmin etmek yerine ayrı tut
      skip('barkodu aynı, boyu farklı ürün');
      continue;
    }
    const group = g ?? { id: `g${gtin}`, by: 'barkod' as const, size, listings: [], keys: new Set<string>() };
    group.listings.push(l);
    byGtin.set(gtin, group);
    if (key) gtinsOf.set(key, (gtinsOf.get(key) ?? new Set()).add(gtin));
  }

  const byName = new Map<string, Group>();
  for (const { l, size, key } of later) {
    const gtins = key ? gtinsOf.get(key) : undefined;
    // Aynı ada iki ayrı barkod düşüyorsa hangisi olduğu bilinemez, ayrı ürün kalır
    if (gtins?.size === 1) {
      byGtin.get([...gtins][0])!.listings.push(l);
      continue;
    }
    const k = key && !gtins ? key : `${l.market}|${l.sku}`;
    const g = byName.get(k) ?? { id: `n${hash(k)}`, by: 'ad' as const, size, listings: [] };
    g.listings.push(l);
    byName.set(k, g);
  }
  const groups = [...byGtin.values(), ...byName.values()].map(({ id, by, size, listings }): Group => ({
    id, size, listings, by: new Set(listings.map((l) => l.market)).size > 1 ? by : 'tek',
  }));
  return { groups, skipped };
}
