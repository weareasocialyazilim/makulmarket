import { describe, expect, it } from 'vitest';
import { cleanGtin, isShelfId, matchListings, parseSize, sizeLabel, type Listing } from './matching';

let n = 0;
const item = (market: string, title: string, more: Partial<Listing> = {}): Listing => ({ market, title, sku: String(++n), category: 'sut', price: 10, brand: 'Deneme', ...more });
const groups = (...list: Listing[]) => matchListings(list).groups.map((g) => g.listings.map((l) => l.market).join('')).sort();
const EAN = '4006381333931';

describe('boy okuma', () => {
  it.each([
    ['Süt 1 L', '1 L'], ['Süt 1000 ml', '1 L'], ['SÜT 1LT', '1 L'], ['Pirinç 2,5 kg', '2,5 kg'], ['Kahve 100GR', '100 g'],
    ['Maden suyu 6x200 ml', '6 × 200 ml'], ["Maden suyu 6'lı 200 ml", '6 × 200 ml'], ['Ton balığı 160 g x 2', '2 × 160 g'],
    ["Yumurta 30'lu", '30 adet'], ['Tuvalet kağıdı 16 Rulo', '16 adet'], ['%3 yağlı süt 200 ml', '200 ml'], ['Domates', null],
  ])('%s', (title, label) => {
    const read = parseSize(title);
    expect(read && sizeLabel(read.size)).toBe(label);
  });
});

describe('barkod', () => {
  it('kontrol basamağını ve uzunluğu denetler, market içi kodu saymaz', () => {
    expect(cleanGtin(EAN)).toBe(`0${EAN}`);
    expect(cleanGtin('4006381333932')).toBeNull();
    expect(cleanGtin('123')).toBeNull();
    expect(cleanGtin('0000000000000')).toBeNull();
    expect(cleanGtin('2000000000015', true)).not.toBeNull();
    expect(cleanGtin('2000000000015')).toBeNull();
  });
});

describe('ürün eşleştirme', () => {
  it('barkodu aynı olanı adı farklı da olsa birleştirir', () =>
    expect(groups(item('x', 'Deneme Süt 1 L', { gtin: EAN }), item('y', 'DNM TAM Y. SÜT 1LT', { gtin: EAN }))).toEqual(['xy']));
  it('barkodsuz kaydı marka, ad ve boyla bulur', () =>
    expect(groups(item('x', 'Deneme Tam Yağlı Süt 1 L', { gtin: EAN }), item('y', 'DENEME SÜT TAM YAĞLI 1000 ML'))).toEqual(['xy']));
  it.each([
    ['çeşidi farklı', 'Deneme Yarım Yağlı Süt 1 L', {}], ['boyu farklı', 'Deneme Tam Yağlı Süt 500 ml', {}],
    ['markası farklı', 'Başka Tam Yağlı Süt 1 L', { brand: 'Başka' }], ['markası bilinmeyen', 'Tam Yağlı Süt 1 L', { brand: undefined }],
    ['çoklu paket', 'Deneme Tam Yağlı Süt 2x500 ml', {}],
  ])('%s ürünü ayrı tutar', (_, title, more) => expect(groups(item('x', 'Deneme Tam Yağlı Süt 1 L'), item('y', title, more))).toEqual(['x', 'y']));
  it('ad iki ayrı barkoda uyuyorsa tahmin etmez', () =>
    expect(groups(item('x', 'Deneme Süt 1 L', { gtin: EAN }), item('y', 'Deneme Süt 1 L', { gtin: '96385074' }), item('z', 'Deneme Süt 1 L'))).toEqual(['x', 'y', 'z']));
  it('barkodu aynı ama boyu farklı kaydı kullanmaz', () => {
    const r = matchListings([item('x', 'Deneme Süt 1 L', { gtin: EAN }), item('y', 'Deneme Süt 200 ml', { gtin: EAN })]);
    expect(r.groups.map((g) => g.listings.length)).toEqual([1]);
    expect(r.skipped).toEqual({ 'barkodu aynı, boyu farklı ürün': 1 });
  });
  it('tartılı ürünü markasız eşleştirir', () => {
    const kg = { weighed: true, brand: undefined, size: { amount: 1, unit: 'kg' as const } };
    expect(groups(item('x', 'Muz kg', kg), item('y', 'MUZ', kg), item('y', 'Yerli Muz', kg))).toEqual(['xy', 'y']);
  });
  it('kimlik sıradan bağımsız ve kalıcıdır', () => {
    const a = item('x', 'Deneme Süt 1 L');
    const b = item('y', 'SÜT DENEME 1 LT');
    const id = matchListings([a, b]).groups[0].id;
    expect(matchListings([b, a]).groups[0].id).toBe(id);
    expect(isShelfId(id)).toBe(true);
    expect(isShelfId('sut')).toBe(false);
    expect(isShelfId('nohut')).toBe(false);
  });
});
