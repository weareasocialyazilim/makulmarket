import { serves } from './view';
import { normalize } from './engine';
import type { Catalog, CategoryId, Product } from './types';

/** Bütün market ürünlerinde arama. Yalnızca sunucuda çalışır: ürünlerin hepsi tarayıcıya inmez */
export type ShelfSort = 'onerilen' | 'fiyat' | 'birim';
export const PAGE_SIZE = 24;
export const MAX_IDS = 120;

export interface ShelfQuery {
  text?: string;
  category?: CategoryId;
  staple?: string;
  sort?: ShelfSort;
  area?: string;
  page?: number;
}

const prices = (p: Product) => p.prices.filter((x): x is number => x != null);

export function createShelf(products: Product[], { markets, areas }: Pick<Catalog, 'markets' | 'areas'>) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const rows = products.map((p) => {
    const words = normalize(`${p.brand ?? ''} ${p.name}`).replace(/[^a-z0-9%]+/g, ' ').trim();
    return { p, words: ` ${words}`, name: ` ${words}`.replace(` ${normalize(p.brand ?? '')} `, ' ') };
  });

  /** Bölgedeki en düşük fiyat ve kaç markette olduğu */
  const offer = (p: Product, open: boolean[]) => {
    let low = Infinity;
    let count = 0;
    p.prices.forEach((x, m) => {
      if (x == null || !open[m]) return;
      count++;
      if (x < low) low = x;
    });
    return { low, count };
  };

  return {
    size: products.length,
    get: (id: string) => byId.get(id),
    /** En az iki markette fiyatı bilinen, yani karşılaştırılabilen ürünler */
    comparable: () => products.filter((p) => prices(p).length > 1).map((p) => p.id),
    byIds: (ids: string[]) => ids.slice(0, MAX_IDS).flatMap((id) => byId.get(id) ?? []),
    /** Yerine alınabilecekler: aynı temel ürünün markaları, yoksa aynı reyonda adı en çok benzeyenler */
    similar(p: Product, limit = 6): Product[] {
      const staple = byId.has(p.id) ? p.staple : p.id;
      const key = (r: (typeof rows)[number]) => new Set(r.name.split(' ').filter((w) => w.length > 2 && !/\d/.test(w)));
      const own = rows.find((r) => r.p.id === p.id);
      const mine = own ? key(own) : new Set<string>();
      const nearSize = (x: Product) => (x.unit === p.unit ? Math.abs(Math.log(x.pack / p.pack)) : 9);
      return rows
        .filter((r) => r.p.id !== p.id && r.p.category === p.category && (staple ? r.p.staple === staple : true))
        .map((r) => {
          const theirs = key(r);
          const same = [...theirs].filter((w) => mine.has(w)).length;
          return { p: r.p, score: staple ? 1 : same / Math.max(1, new Set([...theirs, ...mine]).size), near: nearSize(r.p) };
        })
        .filter((x) => x.score >= 0.4)
        .sort((a, b) => b.score - a.score || a.near - b.near || Math.min(...prices(a.p)) - Math.min(...prices(b.p)))
        .slice(0, limit)
        .map((x) => x.p);
    },
    /** Bir markette bulunmayan ürünün yerine o markette satılan benzerleri */
    insteadOf(id: string, market: number, limit = 3): Product[] {
      const p = byId.get(id);
      return p ? this.similar(p, Infinity).filter((x) => x.prices[market] != null).slice(0, limit) : [];
    },
    search({ text = '', category, staple, sort = 'onerilen', area, page = 0 }: ShelfQuery) {
      const openIn = (a: string) => markets.map((m) => serves(m.areas, a));
      const asOf = area ? openIn(area) : [];
      const open = asOf.includes(true) ? asOf : openIn(areas[0]);
      const asked = normalize(text.slice(0, 80)).replace(/[^a-z0-9%]+/g, ' ').trim().split(' ').filter(Boolean);
      const hits = rows
        .filter((r) => (!category || r.p.category === category) && (!staple || r.p.staple === staple) && asked.every((w) => r.words.includes(` ${w}`)))
        .flatMap((r) => {
          const { low, count } = offer(r.p, open);
          // Aranan söz adın başındaysa ve bütün hâliyle geçiyorsa önde: "süt" yazınca "sütlaç" sonra gelir
          const whole = asked.filter((w) => `${r.words} `.includes(` ${w} `)).length;
          const first = asked.length > 0 && r.name.trimStart().startsWith(asked[0]) ? 1 : 0;
          return count ? [{ p: r.p, low, unit: low / r.p.pack, rank: whole * 100 + first * 50 + count }] : [];
        });
      hits.sort((a, b) =>
        (sort === 'fiyat' ? a.low - b.low : sort === 'birim' ? a.p.unit.localeCompare(b.p.unit) || a.unit - b.unit : b.rank - a.rank) ||
        a.low - b.low || (a.p.id < b.p.id ? -1 : 1));
      const start = Math.max(0, page) * PAGE_SIZE;
      return { total: hits.length, products: hits.slice(start, start + PAGE_SIZE).map((h) => h.p) };
    },
  };
}
export type Shelf = ReturnType<typeof createShelf>;
