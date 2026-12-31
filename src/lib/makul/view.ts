import type { Catalog, Market, Product } from './types';

/** "İstanbul" bütün ili, "Kadıköy, İstanbul" yalnızca ilçeyi anlatır */
export const serves = (areas: string[], where: string) => areas.some((a) => a === where || where.endsWith(`, ${a}`));

/** Seçilen bölgeye hizmet veren marketlerle sınırlı katalog. Başka bölgenin ucuz fiyatı hiçbir ekranda görünmez */
export function areaView(full: Catalog, area: string) {
  const kept = full.markets.map((m, i) => [m, i] as const).filter(([m]) => serves(m.areas, area));
  const pick = <T,>(list: T[]) => kept.map(([, i]) => list[i]);
  const show = (p: Product): Product => ({ ...p, prices: pick(p.prices), titles: p.titles && pick(p.titles), links: p.links && pick(p.links) });
  const markets = kept.map(([m]): Market => ({ ...m, delivery: m.delivery.filter((d) => !d.areas || serves(d.areas, area)) }));
  return { catalog: { ...full, markets, products: Object.fromEntries(Object.values(full.products).map((p) => [p.id, show(p)])) }, show };
}
