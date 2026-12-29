import type { Catalog, DeliveryOption, Market, Product } from './types';

/**
 * Gerçek fiyatların siteye girdiği tek kapı. İzinli kaynak hangisi olursa olsun verisi önce bu biçime çevrilir.
 * Örnek dosya: README, "Gerçek fiyatlara geçiş".
 */
export interface PriceFeed {
  version: 1;
  /** Ekranda gösterilen kaynak adı */
  source: string;
  /** Teslimat kurallarının geçerli olduğu yer, örneğin "Kadıköy, İstanbul" */
  area: string;
  /** ISO 8601 */
  generatedAt: string;
  markets: {
    id: string;
    name: string;
    /** Marketin kendi sitesi, https */
    url?: string;
    /** Sipariş başına ek ücretler */
    extraFee: number;
    /** Kuralı bilinmeyen market için boş bırakılır: ücretsiz sayılmaz, teslimat karşılaştırmasına girmez */
    delivery: DeliveryOption[];
  }[];
  offers: {
    /** Sitedeki ürün kimliği */
    product: string;
    market: string;
    /** Marketteki tam ürün adı, marka dahil */
    title: string;
    /** Fiyatın karşılığı olan miktar, ürünün biriminde (kg, L, adet) */
    amount: number;
    price: number;
    /** Fiyatın görüldüğü an, ISO 8601 */
    seenAt: string;
  }[];
}

/** Bundan eski fiyat karşılaştırmaya girmez */
const MAX_AGE_DAYS = 3;
const DAY = 86_400_000;

export interface FeedReport {
  used: number;
  /** Neden -> kaç teklif kullanılmadı */
  skipped: Record<string, number>;
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const text = (x: unknown): x is string => typeof x === 'string' && x.trim() !== '';
const money = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const isHttps = (x: unknown) => {
  try {
    return typeof x === 'string' && new URL(x).protocol === 'https:';
  } catch {
    return false;
  }
};

function check(ok: unknown, what: string): asserts ok {
  if (!ok) throw new Error(`Fiyat dosyası geçersiz: ${what}`);
}

/** Dosyanın iskeleti bozuksa derleme durur: yanlış kuralla yayına çıkmaktansa eski sürüm yayında kalsın */
function readFeed(raw: unknown): PriceFeed {
  check(isObj(raw) && raw.version === 1, 'version 1 değil');
  check(text(raw.source) && text(raw.area), 'source ya da area yok');
  check(text(raw.generatedAt) && Number.isFinite(Date.parse(raw.generatedAt)), 'generatedAt tarih değil');
  check(Array.isArray(raw.markets) && raw.markets.length > 0, 'market yok');
  for (const m of raw.markets as unknown[]) {
    check(isObj(m) && text(m.id) && text(m.name) && m.id !== 'split', 'marketin id ya da adı yok');
    check(money(m.extraFee), `${m.id} ek ücreti`);
    check(m.url === undefined || isHttps(m.url), `${m.id} adresi https değil`);
    check(Array.isArray(m.delivery), `${m.id} teslimat listesi`);
    for (const d of m.delivery as unknown[]) {
      check(isObj(d) && text(d.name) && text(d.time) && money(d.min) && money(d.fee) && money(d.freeOver), `${m.id} teslimat kuralı`);
    }
  }
  const ids = (raw.markets as { id: string }[]).map((m) => m.id);
  check(new Set(ids).size === ids.length, 'aynı market iki kez var');
  check(Array.isArray(raw.offers), 'offers yok');
  return raw as unknown as PriceFeed;
}

/** Ürün listesini korur, fiyatları ve marketleri dosyadan alır. Kullanılamayan teklifler sayılıp atlanır */
export function catalogFromFeed(raw: unknown, base: Catalog): { catalog: Catalog; report: FeedReport } {
  const feed = readFeed(raw);
  const made = Date.parse(feed.generatedAt);
  const report: FeedReport = { used: 0, skipped: {} };
  const skip = (why: string) => void (report.skipped[why] = (report.skipped[why] ?? 0) + 1);

  const best = new Map<string, { price: number; title: string }>();
  for (const o of feed.offers as unknown[]) {
    if (!isObj(o) || !text(o.title) || !money(o.price) || o.price === 0 || typeof o.amount !== 'number' || !(o.amount > 0)) {
      skip('bozuk kayıt');
      continue;
    }
    const p = typeof o.product === 'string' && Object.hasOwn(base.products, o.product) ? base.products[o.product] : null;
    const market = feed.markets.findIndex((m) => m.id === o.market);
    if (!p || market < 0) {
      skip('tanınmayan ürün ya da market');
      continue;
    }
    const age = made - Date.parse(String(o.seenAt));
    if (!(age <= MAX_AGE_DAYS * DAY && age >= -DAY)) {
      skip('eski ya da tarihsiz fiyat');
      continue;
    }
    // Tartılı ürün kendi birimine çevrilir. Paketli üründe farklı boyu orantılamak yanlış toplam verir
    if (p.packLabel && Math.abs(o.amount - p.pack) / p.pack > 0.02) {
      skip('farklı paket boyu');
      continue;
    }
    const price = Math.round((p.packLabel ? o.price : (o.price / o.amount) * p.pack) * 100) / 100;
    if (!(price > 0)) {
      skip('bozuk kayıt');
      continue;
    }
    report.used++;
    const key = `${p.id} ${market}`;
    const old = best.get(key);
    if (!old || price < old.price) best.set(key, { price, title: o.title.trim() });
  }
  check(best.size > 0, 'kullanılabilir fiyat yok');

  const markets: Market[] = feed.markets.map(({ id, name, url, extraFee, delivery }) => ({ id, name, url, extraFee, delivery }));
  const products = Object.fromEntries(
    Object.values(base.products).map((p): [string, Product] => {
      const offers = markets.map((_, m) => best.get(`${p.id} ${m}`) ?? null);
      return [p.id, { ...p, prices: offers.map((o) => o?.price ?? null), titles: offers.map((o) => o?.title ?? null) }];
    }),
  );
  return {
    catalog: { isSample: false, source: feed.source, area: feed.area, pricedAt: feed.generatedAt, markets, products },
    report,
  };
}

/** Fiyat dosyası günler önce üretildiyse kullanıcı uyarılır */
export const isStale = (pricedAt: string, now = Date.now()) => now - Date.parse(pricedAt) > MAX_AGE_DAYS * DAY;
