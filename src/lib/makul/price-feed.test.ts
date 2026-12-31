import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { shelfWarnings } from './allergens';
import { createEngine } from './engine';
import { buildCatalog, isStale, priceDateText, type MarketFeed } from './price-feed';
import { recipes, swapTable } from './recipes';
import { sampleCatalog } from './sample-catalog';
import { createShelf } from './shelf';
import { areaView } from './view';

const at = '2027-01-15T06:00:00Z';
const now = Date.parse(at) + 3_600_000;
const kurye = { name: 'Kurye', time: 'bugün', min: 10, fee: 20, freeOver: 0 };
let sku = 0;
const item = (title: string, price: number, more = {}) => ({ sku: `s${++sku}`, title, price, category: 'sut', brand: title.split(' ')[0], seenAt: at, ...more });
const feed = (id: string, listings: unknown[], market = {}, more = {}) => ({
  id,
  raw: { version: 2, source: `Kaynak ${id}`, generatedAt: at, market: { id, name: id.toUpperCase(), extraFee: 5, areas: ['Kadıköy'], delivery: [kurye], ...market }, listings, ...more } as unknown as MarketFeed,
});
const build = (...files: { id: string; raw: unknown }[]) => buildCatalog(files, sampleCatalog, now);
const line = (product: string, count = 1) => ({ product, count, for: [] });
const milk = { staple: 'sut' };

describe('market dosyaları', () => {
  it('koli yerine tek parça fiyatı yazılmışsa o fiyatı göstermez, farklı boyu eşleştirmez', () => {
    const { shelf, report } = build(
      feed('x', [item('Alfa Su 60x180 ml', 2, { category: 'icecek' })]),
      feed('y', [item('Alfa Su 60x180 ml', 220, { category: 'icecek' }), item('Alfa Su 180 ml', 4, { category: 'icecek' })]),
    );
    expect(shelf.map((p) => [p.packLabel, p.prices])).toEqual([['60 × 180 ml', [null, 220]], ['180 ml', [null, 4]]]);
    expect(report.skipped).toEqual({ 'öteki marketlere göre şüpheli düşük fiyat': 1 });
  });
  it('gerçek bir indirimi şüpheli saymaz', () => {
    const { shelf } = build(feed('x', [item('Alfa Süt 1 L', 20)]), feed('y', [item('Alfa Süt 1 L', 50)]));
    expect(shelf[0].prices).toEqual([20, 50]);
  });
  it('her marketi kendi kaynağı ve tarihiyle açar, temel ürüne en ucuz markayı yazar', () => {
    const { catalog, shelf, report } = build(
      feed('x', [item('Alfa Süt 1 L', 50, milk), item('Beta Süt 1 L', 45, { ...milk, url: 'https://example.com/beta' })]),
      feed('y', [item('ALFA SÜT 1000 ML', 48, milk)]),
    );
    expect(catalog).toMatchObject({ isSample: false, areas: ['Kadıköy'], unavailable: [] });
    expect(catalog.markets.map((m) => [m.id, m.source, m.pricedAt])).toEqual([['x', 'Kaynak x', at], ['y', 'Kaynak y', at]]);
    expect(catalog.products.sut).toMatchObject({ prices: [45, 48], titles: ['Beta Süt 1 L', 'ALFA SÜT 1000 ML'], links: ['https://example.com/beta', null] });
    expect(shelf.map((p) => [p.name, p.prices])).toEqual([['Alfa Süt 1 L', [50, 48]], ['Beta Süt 1 L', [45, null]]]);
    expect(report).toMatchObject({ listings: 3, products: 2, matched: { barkod: 0, ad: 1 }, failed: {} });
  });
  it('bir marketin dosyası bozulunca ötekiler çalışır, bozuk olanın adı kalır', () => {
    const { catalog, report } = build(
      feed('x', [item('Alfa Süt 1 L', 50)]),
      feed('eski', [item('Alfa Süt 1 L', 1)], {}, { generatedAt: '2027-01-01T00:00:00Z' }),
      feed('kural', [item('Alfa Süt 1 L', 1)], { delivery: [{ name: 'a', time: 'b', min: 1, freeOver: 0 }] }),
      feed('adres', [item('Alfa Süt 1 L', 1)], { url: 'javascript:alert(1)' }),
      feed('bos', []),
      { id: 'yok', raw: null },
      { id: 'baska', raw: feed('x', [item('Alfa Süt 1 L', 1)]).raw },
    );
    expect(catalog.markets.map((m) => m.id)).toEqual(['x']);
    expect(Object.keys(report.failed)).toEqual(['eski', 'kural', 'adres', 'bos', 'yok', 'baska']);
    expect(catalog.unavailable).toContain('ESKI');
    expect(catalog.unavailable).toContain('yok');
  });
  it('hiçbir dosya kullanılamıyorsa derlemeyi durdurur, örnek fiyata dönmez', () => {
    expect(() => build({ id: 'x', raw: {} })).toThrow('Hiçbir fiyat dosyası kullanılamadı');
  });
  it('güvenilmeyen kaydı atlar ve nedenini sayar', () => {
    const { report, shelf } = build(feed('x', [
      item('Alfa Süt 1 L', 50), item('Alfa Süt 2 L', 0), item('Alfa Kefir 1 L', 9, { category: 'yok' }), null,
      item('Alfa Ayran 1 L', 9, { seenAt: '2027-01-01T00:00:00Z' }), item('Alfa Peynir', 90), item('Alfa Labne 200 g', 40, { url: 'http://x' }),
    ]));
    expect(report.skipped).toEqual({ 'bozuk kayıt': 3, 'eski ya da tarihsiz fiyat': 1, 'boyu anlaşılmayan ürün': 1 });
    expect(shelf.find((p) => p.name.includes('Labne'))?.links).toEqual([null]);
  });
  it('tartılı ürünün fiyatını miktarından hesaplar', () => {
    const { catalog } = build(feed('x', [item('Domates', 80, { category: 'sebze', brand: undefined, weighed: true, size: { amount: 2, unit: 'kg' }, staple: 'domates' })]));
    expect(catalog.products.domates.prices).toEqual([40 * catalog.products.domates.pack]);
  });
  it('eski dosyayı bildirir', () => {
    expect(isStale(at, Date.parse(at) + 2 * 86_400_000)).toBe(false);
    expect(isStale(at, Date.parse(at) + 4 * 86_400_000)).toBe(true);
  });
  it('derleme betiği dosyaları okuyup sonucu yazar', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'fiyat-'));
    try {
      const today = new Date().toISOString();
      const { raw } = feed('x', [item('Alfa Süt 1 L', 50, { seenAt: today })], {}, { generatedAt: today });
      writeFileSync(path.join(dir, 'x.json'), JSON.stringify(raw));
      execFileSync(process.execPath, [path.resolve('scripts/prepare-price-feed.mjs')], {
        cwd: dir, stdio: 'pipe', env: { ...process.env, MARKET_DATA_ENABLED: 'true', MARKET_FEEDS: `x=${dir}/x.json,z=${dir}/yok.json` },
      });
      const read = (f: string) => JSON.parse(readFileSync(path.join(dir, 'src/generated', f), 'utf8'));
      expect(read('price-feed.json')).toMatchObject({ isSample: false, unavailable: ['z'] });
      expect(read('shelf.json')).toHaveLength(1);
    } finally {
      rmSync(dir, { recursive: true });
    }
  });
});

describe('bölgeler', () => {
  const { catalog, shelf } = build(
    feed('x', [item('Alfa Süt 1 L', 50, milk)], { areas: ['Kadıköy', 'Çankaya'], delivery: [{ ...kurye, areas: ['Kadıköy'] }] }),
    feed('y', [item('Alfa Süt 1 L', 30, milk)], { areas: ['Çankaya'] }),
  );
  it('bölgeye gelmeyen marketin ucuz fiyatı görünmez', () => {
    const v = areaView(catalog, 'Kadıköy');
    expect(v.catalog.markets.map((m) => m.id)).toEqual(['x']);
    expect(v.catalog.products.sut.prices).toEqual([50]);
    expect(createShelf(shelf, catalog).search({ sort: 'fiyat', area: 'Kadıköy' }).total).toBe(1);
  });
  it('başka bölgenin teslimat kuralı kullanılmaz', () => {
    const e = createEngine(areaView(catalog, 'Çankaya').catalog, recipes, swapTable);
    expect(e.quote([line('sut')], { delivery: true }).map((q) => [q.info.id, q.status])).toEqual([['y', 'ok'], ['x', 'no-delivery']]);
  });
});

describe('eksik fiyat ve kural', () => {
  const { catalog } = build(
    feed('x', [item('Alfa Süt 1 L', 50, milk), item('Alfa Un 1 kg', 40, { category: 'bakliyat', staple: 'un' })]),
    feed('y', [item('Alfa Süt 1 L', 30, milk)], { delivery: [] }),
  );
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

describe('markalı üründe alerjen', () => {
  const { shelf } = build(feed('x', [item('Alfa Fındıklı Gofret 40 g', 10, { category: 'atistirmalik' }), item('Alfa Süt 1 L', 50, milk), item('Alfa Süt Köpüğü Şampuan 1 L', 50, { category: 'kisisel' })]));
  const [wafer, milkItem, shampoo] = shelf;
  it('addaki ipucu yalnızca "içerebilir" der, temel ürünün bilgisi kesindir', () => {
    expect(shelfWarnings(wafer, ['kuruyemis', 'balik'])).toEqual([{ allergen: 'kuruyemis', level: 'may' }]);
    expect(shelfWarnings(milkItem, ['sut'])).toEqual([{ allergen: 'sut', level: 'contains' }]);
    expect(shelfWarnings(shampoo, ['sut'])).toEqual([]);
  });
});

describe('marketin yanındaki fiyat tarihi', () => {
  const now = Date.parse('2027-01-15T10:00:00+03:00');
  const text = (pricedAt?: string, source: string | undefined = 'X Market') => priceDateText({ pricedAt, source }, false, now);
  it('bugün, dün ve daha eskiyi Türkiye saatine göre yazar', () => {
    expect(text('2027-01-15T06:00:00+03:00')).toBe('Fiyatlar bugün 06.00. Kaynak: X Market');
    expect(text('2027-01-14T06:00:00+03:00')).toBe('Fiyatlar dün 06.00. Kaynak: X Market');
    expect(text('2027-01-13T06:00:00+03:00')).toBe('Fiyatlar 13 Ocak tarihli. Kaynak: X Market');
    // UTC'de hâlâ bir önceki gün
    expect(text('2027-01-14T21:30:00Z')).toBe('Fiyatlar bugün 00.30. Kaynak: X Market');
  });
  it('bayat fiyatı söyler, bilinmeyeni uydurmaz', () => {
    expect(text('2027-01-10T06:00:00+03:00')).toBe('Fiyatlar eski olabilir, 10 Ocak tarihli. Kaynak: X Market');
    expect(text(undefined)).toBe('Fiyat tarihi bilinmiyor. Kaynak: X Market');
    expect(priceDateText({ pricedAt: '2027-01-15T06:00:00+03:00', source: 'X' }, true, now)).toBe('Örnek fiyat');
  });
});
