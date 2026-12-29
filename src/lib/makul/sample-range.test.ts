import { describe, expect, it } from 'vitest';
import { sampleCatalog } from './sample-catalog';
import { sampleListings } from './sample-range';
import { createShelf } from './shelf';
import { toShelf } from './price-feed';

const listings = sampleListings(sampleCatalog);
const { products, matched, skipped } = toShelf(listings, sampleCatalog.markets, { allowInternalGtin: true });
const shelf = createShelf(products, sampleCatalog);
const low = (p: (typeof products)[number]) => Math.min(...p.prices.filter((x): x is number => x != null));

describe('örnek ürün rafı', () => {
  it('binlerce kayıttan her kategoride ürün çıkarır, hiçbirini atlamaz', () => {
    console.info(listings.length, products.length, matched);
    expect(products.length).toBeGreaterThan(1000);
    expect(skipped).toEqual({});
    expect(new Set(products.map((p) => p.category)).size).toBe(12);
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
  });
  it('farklı yazılan ve barkodsuz kayıtları tek üründe toplar', () => {
    const milk = products.filter((p) => p.staple === 'sut' && p.packLabel === '1 L' && /tam yağlı/i.test(p.name));
    expect(milk.length).toBe(new Set(milk.map((p) => p.brand)).size);
    expect(milk.some((p) => p.prices[2] != null && p.prices.filter((x) => x != null).length > 5)).toBe(true);
  });
  it('temel ürünün fiyatı en ucuz markanınkiyle aynıdır', () => {
    for (const id of ['sut', 'pirinc', 'yumurta', 'deterjan', 'kagit']) {
      const staple = sampleCatalog.products[id];
      staple.prices.forEach((price, m) => {
        const label = id === 'deterjan' ? '735 ml' : id === 'kagit' ? '16 adet' : staple.packLabel;
        const cheapest = Math.min(...products.filter((p) => p.staple === id && p.packLabel === label && p.prices[m] != null).map((p) => p.prices[m]!));
        if (price != null) expect(cheapest, `${id} ${m}`).toBe(price);
      });
    }
  });
});

describe('ürün arama', () => {
  it('Türkçe harfsiz, yarım ve ters sırayla yazılanı bulur', () => {
    expect(shelf.search({ text: 'sut' }).products[0].name).toMatch(/süt/i);
    expect(shelf.search({ text: 'yarım yağlı süt' }).total).toBeGreaterThan(0);
    expect(shelf.search({ text: 'süt yarım' }).total).toBe(shelf.search({ text: 'yarım süt' }).total);
    expect(shelf.search({ text: 'camasir det' }).total).toBeGreaterThan(0);
    expect(shelf.search({ text: 'olmayan ürün' }).total).toBe(0);
  });
  it('sayfalar üst üste binmez, sıralama fiyatı artırır', () => {
    const a = shelf.search({ category: 'icecek', sort: 'fiyat' });
    const b = shelf.search({ category: 'icecek', sort: 'fiyat', page: 1 });
    expect(a.products).toHaveLength(24);
    expect(new Set([...a.products, ...b.products].map((p) => p.id)).size).toBe(48);
    const prices = a.products.map(low);
    expect(prices[0]).toBeLessThanOrEqual(prices[23]);
  });
  it('bölgeye gelmeyen marketin ürününü göstermez', () => {
    const only = products.filter((p) => p.prices.every((x, m) => (x != null) === (m === 8)));
    expect(only.length).toBeGreaterThan(0);
    const find = (area: string) => shelf.search({ text: `${only[0].brand} ${only[0].name}`.slice(0, 80), area }).products.some((p) => p.id === only[0].id);
    expect([find('Örnek Bölge 1'), find('Örnek Bölge 2')]).toEqual([false, true]);
  });
  it('otuz bin üründe hızlı kalır', () => {
    const many = createShelf(Array.from({ length: 30_000 }, (_, i) => ({ ...products[i % products.length], id: `n${i}` })), sampleCatalog);
    const t = performance.now();
    many.search({ text: 'yağlı peynir' });
    expect(performance.now() - t).toBeLessThan(500);
  });
});
