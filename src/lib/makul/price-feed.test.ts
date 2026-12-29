import { describe, expect, it } from 'vitest';
import { createEngine } from './engine';
import { catalogFromFeed, isStale } from './price-feed';
import { recipes, swapTable } from './recipes';
import { sampleCatalog } from './sample-catalog';

const at = '2027-01-15T06:00:00Z';
const offer = (product: string, market: string, price: number, amount = 1, more = {}) =>
  ({ product, market, title: `${product} ${market}`, amount, price, seenAt: at, ...more });
const feed = (offers: unknown[], more = {}) => ({
  version: 1, source: 'Test', area: 'Kadıköy', generatedAt: at,
  markets: [
    { id: 'x', name: 'X', url: 'https://example.com', extraFee: 5, delivery: [{ name: 'Kurye', time: 'bugün', min: 10, fee: 20, freeOver: 0 }] },
    { id: 'y', name: 'Y', extraFee: 0, delivery: [] },
  ],
  offers, ...more,
});
const line = (product: string, count = 1) => ({ product, count, for: [] });

describe('fiyat dosyası', () => {
  it('tartılı ürünü birime çevirir, aynı ürünün en ucuzunu adıyla alır', () => {
    const { catalog, report } = catalogFromFeed(feed([offer('domates', 'x', 80, 2), offer('sut', 'x', 50), offer('sut', 'x', 45, 1, { title: 'Ucuz Süt' })]), sampleCatalog);
    expect(catalog).toMatchObject({ isSample: false, source: 'Test', area: 'Kadıköy', pricedAt: at });
    expect(catalog.products.domates.prices).toEqual([10, null]);
    expect(catalog.products.sut).toMatchObject({ prices: [45, null], titles: ['Ucuz Süt', null] });
    expect(report).toEqual({ used: 3, skipped: {} });
  });
  it('güvenilmeyen teklifi atlar ve nedenini sayar', () => {
    const { catalog, report } = catalogFromFeed(feed([
      offer('sut', 'x', 50), offer('salca', 'x', 60, 0.7), offer('yag', 'x', 90, 1, { seenAt: '2027-01-01T00:00:00Z' }),
      offer('un', 'x', 30, 1, { seenAt: 'dün' }), offer('yok', 'x', 5), offer('un', 'z', 5), offer('un', 'x', 0), null,
    ]), sampleCatalog);
    expect(report).toEqual({ used: 1, skipped: { 'farklı paket boyu': 1, 'eski ya da tarihsiz fiyat': 2, 'tanınmayan ürün ya da market': 2, 'bozuk kayıt': 2 } });
    expect(catalog.products.salca.prices).toEqual([null, null]);
  });
  it.each([
    ['boş', {}], ['fiyatsız', feed([])], ['tarihsiz', feed([offer('sut', 'x', 5)], { generatedAt: 'x' })],
    ['ücreti eksik', feed([offer('sut', 'x', 5)], { markets: [{ id: 'x', name: 'X', extraFee: 0, delivery: [{ name: 'a', time: 'b', min: 1, freeOver: 0 }] }] })],
    ['adresi güvensiz', feed([offer('sut', 'x', 5)], { markets: [{ id: 'x', name: 'X', url: 'javascript:alert(1)', extraFee: 0, delivery: [] }] })],
  ])('bozuk dosyayı reddeder: %s', (_, raw) => expect(() => catalogFromFeed(raw, sampleCatalog)).toThrow('Fiyat dosyası geçersiz'));
  it('eski dosyayı bildirir', () => {
    expect(isStale(at, Date.parse(at) + 2 * 86_400_000)).toBe(false);
    expect(isStale(at, Date.parse(at) + 4 * 86_400_000)).toBe(true);
  });
});

describe('eksik fiyat ve kural', () => {
  const { catalog } = catalogFromFeed(feed([offer('sut', 'x', 50), offer('sut', 'y', 30), offer('un', 'x', 40)]), sampleCatalog);
  const e = createEngine(catalog, recipes, swapTable);
  it('teslimat kuralı bilinmeyen marketi ücretsiz saymaz, mağazada karşılaştırır', () => {
    const q = e.quote([line('sut')], { delivery: true });
    expect(q.map((x) => [x.info.id, x.status])).toEqual([['x', 'ok'], ['y', 'no-delivery']]);
    expect(e.quote([line('sut')], { delivery: false })[0]).toMatchObject({ info: { id: 'y' }, status: 'ok', total: 30 });
  });
  it('hiçbir markette fiyatı olmayan ürünü toplama katmaz, bilinmiyor sayar', () => {
    const q = e.quote([line('sut'), line('cay')], { delivery: true })[0];
    expect(q).toMatchObject({ status: 'ok', total: 75, missing: [] });
    expect(e.hasPrice('cay')).toBe(false);
  });
  it('fiyatı eksik yemeği ucuz sanıp önermez', () => {
    const plan = { inCart: false, servings: 4, budget: 1, days: Array(7).fill(null), swaps: [], log: null };
    expect(e.isPriced({ recipe: 'karniyarik', servings: 4, swaps: [] })).toBe(false);
    expect(e.fillEmptyDays(plan, [], { delivery: true }).days).toEqual(plan.days);
  });
});
