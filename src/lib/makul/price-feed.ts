import { matchListings, sizeLabel, type Listing } from './matching.ts';
import { isCategory, type Catalog, type DeliveryOption, type Market, type Product } from './types.ts';

/**
 * Gerçek fiyatların siteye girdiği tek kapı. Her marketin kendi dosyası vardır: izni gelen market tek başına açılır,
 * birinin dosyası bozulunca ötekiler etkilenmez. Örnek dosya: README, "Gerçek fiyatlara geçiş".
 */
export interface MarketFeed {
  version: 2;
  /** Ekranda gösterilen kaynak adı */
  source: string;
  /** ISO 8601 */
  generatedAt: string;
  market: {
    id: string;
    name: string;
    /** Marketin kendi sitesi, https */
    url?: string;
    /** Sipariş başına ek ücretler */
    extraFee: number;
    /** Dosyadaki fiyatların geçerli olduğu bölgeler, örneğin "Kadıköy, İstanbul" */
    areas: string[];
    /** Kuralı bilinmeyen market için boş bırakılır: ücretsiz sayılmaz, teslimat karşılaştırmasına girmez */
    delivery: DeliveryOption[];
  };
  listings: (Omit<Listing, 'market'> & {
    /** Fiyatın görüldüğü an, ISO 8601 */
    seenAt: string;
  })[];
}

/** Bundan eski fiyat karşılaştırmaya girmez */
const MAX_AGE_DAYS = 3;
const DAY = 86_400_000;

export interface FeedReport {
  /** Market kimliği -> dosyanın neden kullanılamadığı */
  failed: Record<string, string>;
  /** Neden -> kaç ürün kullanılmadı */
  skipped: Record<string, number>;
  listings: number;
  products: number;
  /** Birden çok markette bulunan ürünler, eşleşme yoluna göre */
  matched: { barkod: number; ad: number };
  /** Hiçbir markette fiyatı bulunamayan temel ürünler */
  emptyStaples: string[];
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const text = (x: unknown): x is string => typeof x === 'string' && x.trim() !== '';
const money = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const textList = (x: unknown): x is string[] => Array.isArray(x) && x.length > 0 && x.every(text);
const isHttps = (x: unknown): x is string => {
  try {
    return typeof x === 'string' && new URL(x).protocol === 'https:';
  } catch {
    return false;
  }
};
const kurus = (x: number) => Math.round(x * 100) / 100;

function check(ok: unknown, what: string): asserts ok {
  if (!ok) throw new Error(what);
}

function readFeed(raw: unknown, id: string, now: number): MarketFeed {
  check(isObj(raw) && raw.version === 2, 'version 2 değil');
  check(text(raw.source), 'source yok');
  const made = Date.parse(String(raw.generatedAt));
  check(Number.isFinite(made), 'generatedAt tarih değil');
  check(now - made <= MAX_AGE_DAYS * DAY && made - now <= DAY, 'dosya eski ya da tarihi ileride');
  const m = raw.market;
  check(isObj(m) && text(m.id) && text(m.name), 'marketin id ya da adı yok');
  check(m.id === id && /^[a-z0-9-]{1,30}$/.test(id) && id !== 'split', 'market kimliği tanımdakiyle aynı değil');
  check(money(m.extraFee), 'ek ücret');
  check(m.url === undefined || isHttps(m.url), 'market adresi https değil');
  check(textList(m.areas), 'bölge yok');
  check(Array.isArray(m.delivery), 'teslimat listesi');
  for (const d of m.delivery as unknown[]) {
    check(isObj(d) && text(d.name) && text(d.time) && money(d.min) && money(d.fee) && money(d.freeOver), 'teslimat kuralı');
    check(d.kind === undefined || d.kind === 'now' || d.kind === 'slot', 'teslimat türü');
    check(d.areas === undefined || (textList(d.areas) && d.areas.every((a) => (m.areas as string[]).includes(a))), 'teslimat bölgesi');
  }
  check(Array.isArray(raw.listings), 'listings yok');
  return raw as unknown as MarketFeed;
}

/** Ortanca fiyatın bu kadarda birinden ucuz olan fiyat gösterilmez */
const ODD_PRICE = 4;

/** Eşleşen ürünleri site ürününe çevirir. Aynı markette birden çok kayıt varsa en ucuzu alınır */
export function toShelf(all: Listing[], markets: Pick<Market, 'id'>[], o?: { allowInternalGtin?: boolean }) {
  const at = new Map(markets.map((m, i) => [m.id, i]));
  const { groups, skipped } = matchListings(all, o);
  let odd = 0;
  const products = groups.map((g): Product => {
    const best: (Listing | null)[] = markets.map(() => null);
    const weighed = Boolean(g.listings[0].weighed);
    const pack = weighed ? 0.25 : g.size.amount;
    const priceOf = (l: Listing) => kurus(weighed ? (l.price / (l.size?.amount ?? g.size.amount)) * pack : l.price);
    for (const l of g.listings) {
      const m = at.get(l.market)!;
      if (!best[m] || priceOf(l) < priceOf(best[m])) best[m] = l;
    }
    // Koli yerine tek parçanın fiyatı yazılmış olabilir: ötekilerin dörtte birinden ucuzsa o markette fiyatı bilinmiyor sayılır
    const known = best.flatMap((l) => (l ? [priceOf(l)] : [])).sort((a, b) => a - b);
    for (let i = 0; i < best.length; i++) {
      if (best[i] && known.length > 1 && priceOf(best[i]!) * ODD_PRICE < known[known.length >> 1]) {
        best[i] = null;
        odd++;
      }
    }
    // Ad olarak büyük harfle yazılmamış ilk başlığı göster
    const shown = g.listings.find((l) => l.title !== l.title.toLocaleUpperCase('tr')) ?? g.listings[0];
    return {
      id: g.id, name: shown.title.trim(), category: shown.category, unit: g.size.unit,
      pack, packLabel: weighed ? '' : sizeLabel(g.size),
      prices: best.map((l) => (l ? priceOf(l) : null)),
      titles: best.map((l) => l?.title.trim() ?? null),
      links: best.map((l) => l?.url ?? null),
      brand: shown.brand?.trim() || undefined,
      staple: g.listings.find((l) => l.staple)?.staple,
    };
  });
  return {
    products,
    skipped: odd ? { ...skipped, 'öteki marketlere göre şüpheli düşük fiyat': odd } : skipped,
    matched: { barkod: groups.filter((g) => g.by === 'barkod').length, ad: groups.filter((g) => g.by === 'ad').length },
  };
}

/** Bütün market dosyalarından kataloğu ve ürün rafını kurar. Hiçbir dosya kullanılamıyorsa hata verir */
export function buildCatalog(files: { id: string; raw: unknown }[], base: Catalog, now = Date.now()): { catalog: Catalog; shelf: Product[]; report: FeedReport } {
  const report: FeedReport = { failed: {}, skipped: {}, listings: 0, products: 0, matched: { barkod: 0, ad: 0 }, emptyStaples: [] };
  const skip = (why: string, n = 1) => void (report.skipped[why] = (report.skipped[why] ?? 0) + n);
  const markets: Market[] = [];
  const unavailable: string[] = [];
  const all: Listing[] = [];

  for (const { id, raw } of files) {
    try {
      check(!markets.some((m) => m.id === id), 'aynı market iki kez var');
      const feed = readFeed(raw, id, now);
      const usable = (feed.listings as unknown[]).flatMap((l): Listing[] => {
        const size = isObj(l) ? l.size : undefined;
        if (
          !isObj(l) || !text(l.title) || !text(l.sku) || !money(l.price) || l.price === 0 || !isCategory(l.category) ||
          (size !== undefined && !(isObj(size) && typeof size.amount === 'number' && size.amount > 0 && ['kg', 'L', 'adet'].includes(size.unit as string))) ||
          (l.weighed === true && !size)
        ) {
          skip('bozuk kayıt');
          return [];
        }
        const age = now - Date.parse(String(l.seenAt));
        if (!(age <= MAX_AGE_DAYS * DAY && age >= -DAY)) {
          skip('eski ya da tarihsiz fiyat');
          return [];
        }
        return [{
          market: id, sku: l.sku, title: l.title, price: l.price, category: l.category,
          brand: text(l.brand) ? l.brand : undefined,
          gtin: typeof l.gtin === 'string' || typeof l.gtin === 'number' ? String(l.gtin) : undefined,
          size: size as Listing['size'], weighed: l.weighed === true,
          url: isHttps(l.url) ? l.url : undefined,
          staple: typeof l.staple === 'string' && Object.hasOwn(base.products, l.staple) ? l.staple : undefined,
        }];
      });
      check(usable.length > 0, 'kullanılabilir fiyat yok');
      const { name, url, extraFee, areas, delivery } = feed.market;
      markets.push({ id, name, url, extraFee, areas, delivery, source: feed.source, pricedAt: feed.generatedAt });
      all.push(...usable);
    } catch (e) {
      report.failed[id] = (e as Error).message;
      const m = isObj(raw) && isObj(raw.market) ? raw.market : {};
      unavailable.push(text(m.name) ? m.name : id);
    }
  }
  if (!markets.length) throw new Error(`Hiçbir fiyat dosyası kullanılamadı: ${JSON.stringify(report.failed)}`);

  const shelf = toShelf(all, markets);
  for (const [why, n] of Object.entries(shelf.skipped)) skip(why, n);

  // Temel ürünün fiyatı, aynı boydaki en ucuz markanın fiyatıdır
  const products: Record<string, Product> = {};
  for (const p of Object.values(base.products)) {
    const options = shelf.products.filter((x) => x.staple === p.id && x.unit === p.unit && (!p.packLabel ? !x.packLabel : x.packLabel && Math.abs(x.pack - p.pack) / p.pack <= 0.02));
    const best = markets.map((_, m) =>
      options.filter((x) => x.prices[m] != null).sort((a, b) => a.prices[m]! - b.prices[m]!)[0] ?? null,
    );
    products[p.id] = {
      ...p,
      prices: best.map((x, m) => (x ? kurus((x.prices[m]! / x.pack) * (p.packLabel ? x.pack : p.pack)) : null)),
      titles: best.map((x, m) => x?.titles![m] ?? null),
      links: best.map((x, m) => x?.links![m] ?? null),
    };
    if (best.every((x) => !x)) report.emptyStaples.push(p.id);
  }
  // Tartılı temel ürün rafta ikinci kez görünmesin
  const visible = shelf.products.filter((p) => !(p.staple && !p.packLabel));
  report.listings = all.length;
  report.products = visible.length;
  report.matched = shelf.matched;
  const areas = [...new Set(markets.flatMap((m) => m.areas))].sort((a, b) => a.localeCompare(b, 'tr'));
  return { catalog: { isSample: false, areas, unavailable, markets, products }, shelf: visible, report };
}

/** Fiyat dosyası günler önce üretildiyse kullanıcı uyarılır */
export const isStale = (pricedAt: string, now = Date.now()) => now - Date.parse(pricedAt) > MAX_AGE_DAYS * DAY;

const ISTANBUL = 'Europe/Istanbul';
const dayOf = (at: number) => new Date(at).toLocaleDateString('en-CA', { timeZone: ISTANBUL });
/** Bir marketin fiyatlarının tarihi ve kaynağı. Dosyada olmayan bilgi uydurulmaz, yazılmaz */
export function priceDateText({ pricedAt, source }: Pick<Market, 'pricedAt' | 'source'>, isSample: boolean, now = Date.now()) {
  if (isSample) return 'Örnek fiyat';
  const from = source ? ` Kaynak: ${source}` : '';
  if (!pricedAt) return `Fiyat tarihi bilinmiyor.${from}`;
  const at = Date.parse(pricedAt);
  const date = new Date(at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: ISTANBUL });
  if (isStale(pricedAt, now)) return `Fiyatlar eski olabilir, ${date} tarihli.${from}`;
  // Türkiye'de yaz saati yok, bir önceki gün her zaman 24 saat geridedir
  const near = dayOf(at) === dayOf(now) ? 'bugün' : dayOf(at) === dayOf(now - DAY) ? 'dün' : null;
  if (!near) return `Fiyatlar ${date} tarihli.${from}`;
  const time = new Date(at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: ISTANBUL }).replace(':', '.');
  return `Fiyatlar ${near} ${time}.${from}`;
}
