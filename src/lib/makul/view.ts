import type { Catalog, Market, Product } from './types';

/** Seçilen bölgeye hizmet veren marketlerle sınırlı katalog. Başka bölgenin ucuz fiyatı hiçbir ekranda görünmez */
export function areaView(full: Catalog, area: string) {
  const kept = full.markets.map((m, i) => [m, i] as const).filter(([m]) => m.areas.includes(area));
  const pick = <T,>(list: T[]) => kept.map(([, i]) => list[i]);
  const show = (p: Product): Product => ({ ...p, prices: pick(p.prices), titles: p.titles && pick(p.titles), links: p.links && pick(p.links) });
  const markets = kept.map(([m]): Market => ({ ...m, delivery: m.delivery.filter((d) => !d.areas || d.areas.includes(area)) }));
  return { catalog: { ...full, markets, products: Object.fromEntries(Object.values(full.products).map((p) => [p.id, show(p)])) }, show };
}
