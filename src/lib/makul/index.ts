import { createEngine } from './engine';
import { recipes, swapTable } from './recipes';
import { sampleCatalog } from './sample-catalog';

/** Sitenin kullandığı fiyat kaynağı. Gerçek veriye geçiş yalnızca burada yapılır */
export const catalog = sampleCatalog;
export const engine = createEngine(catalog, recipes, swapTable);

export { recipes, swapTable };
export * from './types';
export * from './format';
export { DAYS, clampServings, normalize } from './engine';
export type { MarketQuote, Order, SplitQuote } from './engine';
