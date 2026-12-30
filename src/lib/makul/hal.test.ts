import { describe, expect, it } from 'vitest';
import hal from '@/content/hal.json';
import izmar from '@/content/izmar.json';
import { halPart, halPrices, parseHal, type HalRow } from './hal';
import { recipes } from './index';
import { izmarItems, type IzmarRow } from './izmar';
import { izmarStaples } from './izmar-recipes';

const prices = halPrices(hal.items as HalRow[]);
const staples = izmarStaples(izmarItems(izmar.items as IzmarRow[]));
const part = (name: string, servings = 4) => {
  const r = Object.values(recipes).find((x) => x.name === name)!;
  const needs = Object.entries(r.ingredients).filter(([id]) => !staples[id]?.length).map(([id, four]) => [id, (four * servings) / 4]);
  return halPart(Object.fromEntries(needs), prices);
};

describe('hal fiyatları', () => {
  it('sebzeyi doğru bülten satırına bağlar', () => {
    expect(Object.fromEntries(Object.entries(prices).map(([id, x]) => [id, x.name]))).toMatchObject({
      domates: 'DOMATES SERA', kabak: 'KABAK TAZE', sogan: 'SOĞAN KURU', limon: 'LİMON DİĞER', maydanoz: 'Y.MAYDONOZ', biber: 'BİBER SİVRİ', tfasulye: 'FASULYE AYSE',
    });
    expect(Object.keys(prices)).toHaveLength(17);
  });
  it('gereken miktarı hesaplar, kişi sayısıyla büyütür', () => {
    const menemen = part('Menemen');
    expect(menemen.missing).toEqual([]);
    expect(menemen.total).toBeCloseTo(menemen.rows.reduce((t, x) => t + x.cost, 0));
    expect(part('Menemen', 8).total).toBeCloseTo(menemen.total * 2);
  });
  it('halde de olmayan malzeme eksik kalır', () => {
    expect(part('Tavuk sote').missing).toEqual(['gogus']);
  });
  it('sarımsak başını kiloya çevirir', () => {
    expect(part('Cacık').rows.find((x) => x.id === 'sarimsak')!.cost).toBeLessThanOrEqual(5.75);
  });
  it('bozuk ya da yarım bülteni kabul etmez', () => {
    expect(() => parseHal({ Message: 'hata' })).toThrow('biçimi');
    expect(() => parseHal({ BultenTarihi: '2026-12-29T00:00:00', HalFiyatListesi: [{ MalAdi: 'HAVUÇ', OrtalamaUcret: 30, Birim: 'KG' }] })).toThrow('1 ürün');
  });
});
