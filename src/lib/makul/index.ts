import type { Catalog, Product } from './types';
import { createEngine } from './engine';
import { createListParser } from './shopping-list';
import { recipes, swapTable } from './recipes';
import { sampleCatalog } from './sample-catalog';
import { areaView } from './view';
import feedJson from '@/generated/price-feed.json';

/** Bütün bölgeler ve marketler. Derlemeden önce scripts/prepare-price-feed.mjs yazar; null ise örnek veri kullanılır */
export const fullCatalog: Catalog = (feedJson as unknown as Catalog | null) ?? sampleCatalog;

let area = fullCatalog.areas[0];
let view = areaView(fullCatalog, area);
/** Tarayıcıya sonradan gelen markalı ürünler */
const loaded = new Map<string, Product>();

/** Seçili bölgenin kataloğu. Bölge değişince `setArea` ikisini de yeniler */
export let catalog: Catalog = view.catalog;
export let engine = createEngine(catalog, recipes, swapTable);
export const { parseShoppingList, searchWords, countFor } = createListParser(catalog);

/** Yalnızca tarayıcıda çağrılır: sunucudaki sayfalar ilk bölgeyle hazırlanır */
export function setArea(wanted: string | null) {
  const next = wanted && fullCatalog.areas.includes(wanted) ? wanted : fullCatalog.areas[0];
  if (next === area) return;
  area = next;
  view = areaView(fullCatalog, area);
  catalog = view.catalog;
  for (const p of loaded.values()) catalog.products[p.id] = view.show(p);
  engine = createEngine(catalog, recipes, swapTable);
}
export const currentArea = () => area;

/** Sayfayla birlikte gelen, tariflerin kullandığı temel ürünler */
const STAPLES = Object.keys(fullCatalog.products);
export const staples = () => STAPLES.map((id) => catalog.products[id]);

/** Sunucudan gelen ürünler. `markets`: fiyatların sırası; site yeni sürüme geçmişse sıra farklı olabilir */
export function addProducts(list: Product[], markets: string[]) {
  const from = fullCatalog.markets.map((m) => markets.indexOf(m.id));
  const order = <T,>(x: (T | null)[]) => from.map((i) => (i < 0 ? null : x[i] ?? null));
  for (const p of list) {
    if (STAPLES.includes(p.id)) continue;
    const product = { ...p, prices: order(p.prices), titles: p.titles && order(p.titles), links: p.links && order(p.links) };
    loaded.set(p.id, product);
    catalog.products[p.id] = view.show(product);
  }
}

export { recipes, swapTable };
export * from './types';
export * from './format';
export { DAYS, clampServings, normalize } from './engine';
export type { MarketQuote, Order, SplitQuote } from './engine';
