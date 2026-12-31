import type { Catalog, Product } from './types';
import { createEngine } from './engine';
import { createListParser } from './shopping-list';
import { recipes, swapTable } from './recipes';
import { sampleCatalog } from './sample-catalog';
import { isIzmarId } from './matching';
import { IZMIR, createIzmir, emptyIzmir, type IzmirFile, type IzmirWorld } from './izmir';
import { areaView, serves } from './view';
import feedJson from '@/generated/price-feed.json';

/** Bütün bölgeler ve marketler. Derlemeden önce scripts/prepare-price-feed.mjs yazar; null ise örnek veri kullanılır */
export const fullCatalog: Catalog = (feedJson as unknown as Catalog | null) ?? sampleCatalog;

/**
 * İzmir yalnızca örnek veri varken ayrı bir bölge gibi sunulur: İZMAR'ın açık listesiyle çalışır.
 * İzin veren marketlerin fiyatı gelince bölgeler zaten gerçek olur.
 */
const isServed = (where: string) => (fullCatalog.isSample && where === IZMIR) || fullCatalog.markets.some((m) => serves(m.areas, where));
let izmir: IzmirWorld | null = null;

let area = fullCatalog.areas[0];
let view = areaView(fullCatalog, area);
/** Tarayıcıya sonradan gelen markalı ürünler */
const loaded = new Map<string, Product>();

/** Seçili bölgenin kataloğu. Bölge değişince `setArea` ikisini de yeniler */
export let catalog: Catalog = view.catalog;
export let engine = createEngine(catalog, recipes, swapTable);
let parser = createListParser(catalog);
type Parser = typeof parser;
export const parseShoppingList: Parser['parseShoppingList'] = (...x) => parser.parseShoppingList(...x);
export const searchWords: Parser['searchWords'] = (...x) => parser.searchWords(...x);
export const countFor: Parser['countFor'] = (...x) => parser.countFor(...x);

/** Yalnızca tarayıcıda çağrılır: sunucudaki sayfalar ilk bölgeyle hazırlanır */
export function setArea(wanted: string | null) {
  const next = wanted && isServed(wanted) ? wanted : fullCatalog.areas[0];
  if (next === area) return;
  area = next;
  show();
}
function show() {
  if (inIzmir()) {
    catalog = izmir?.catalog ?? emptyIzmir(BASICS);
  } else {
    view = areaView(fullCatalog, area);
    catalog = view.catalog;
    for (const p of loaded.values()) catalog.products[p.id] = view.show(p);
  }
  engine = createEngine(catalog, recipes, swapTable);
  parser = createListParser(catalog);
}
export const currentArea = () => area;
/** Seçili bölge İzmir: tek market, gerçek fiyatlar */
export const inIzmir = () => area === IZMIR;

/** Tarayıcıya gelen İZMAR ve hal listesi. Gelene kadar İzmir'de hiçbir fiyat görünmez */
export const izmirData = () => izmir;
export function setIzmir(file: IzmirFile) {
  izmir = createIzmir(file, BASICS);
  if (inIzmir()) show();
}

/** Sayfayla birlikte gelen, tariflerin kullandığı temel ürünler */
const BASICS = Object.values(fullCatalog.products);
const STAPLES = BASICS.map((p) => p.id);
/** İzmir'de yalnızca İZMAR listesinde karşılığı olanlar */
export const staples = () => STAPLES.map((id) => catalog.products[id]).filter((p) => !inIzmir() || p.prices[0] != null);

/** Sunucudan gelen ürünler. `markets`: fiyatların sırası; site yeni sürüme geçmişse sıra farklı olabilir */
export function addProducts(list: Product[], markets: string[]) {
  const from = fullCatalog.markets.map((m) => markets.indexOf(m.id));
  const order = <T,>(x: (T | null)[]) => from.map((i) => (i < 0 ? null : x[i] ?? null));
  for (const p of list) {
    // İZMAR'ın ürünleri örnek marketlerin arasına karışmaz
    if (STAPLES.includes(p.id) || isIzmarId(p.id)) continue;
    const product = { ...p, prices: order(p.prices), titles: p.titles && order(p.titles), links: p.links && order(p.links) };
    loaded.set(p.id, product);
    if (!inIzmir()) catalog.products[p.id] = view.show(product);
  }
}

export { recipes, swapTable };
export * from './types';
export * from './format';
export { IZMAR_ID, IZMIR } from './izmir';
export { DAYS, clampServings, normalize } from './engine';
export type { MarketQuote, Order, SplitQuote } from './engine';
