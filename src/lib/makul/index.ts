import type { Catalog } from './types';
import { createEngine } from './engine';
import { createListParser } from './shopping-list';
import { recipes, swapTable } from './recipes';
import { catalogFromFeed } from './price-feed';
import { sampleCatalog } from './sample-catalog';
import feedJson from '@/generated/price-feed.json';

// Derlemeden önce scripts/prepare-price-feed.mjs yazar. null: örnek veri
const feed = feedJson as unknown;
const real = feed ? catalogFromFeed(feed, sampleCatalog) : null;
if (real && typeof window === 'undefined') console.info('Fiyat dosyası:', JSON.stringify(real.report));

/** Sitenin kullandığı fiyat kaynağı */
export const catalog: Catalog = real?.catalog ?? sampleCatalog;
export const engine = createEngine(catalog, recipes, swapTable);
export const parseShoppingList = createListParser(catalog);

export { recipes, swapTable };
export * from './types';
export * from './format';
export { DAYS, clampServings, normalize } from './engine';
export type { MarketQuote, Order, SplitQuote } from './engine';
