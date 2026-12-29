import { describe, expect, it } from 'vitest';
import data from '@/content/izmar.json';
import { bought, izmarExample, izmarItems, izmarTotals, lineTotal, lineUsed, searchIzmar, type IzmarRow } from './izmar';

const items = izmarItems(data.items as IzmarRow[]);

describe('İZMAR listesi', () => {
  it('nohut, bulgur ve yoğurt: paketler 193 TL, kullanılan miktar 79,13 TL', () => {
    const lines = izmarExample(items);
    expect(lines).toHaveLength(3);
    expect(izmarTotals(lines)).toEqual({ packs: 193, used: 79.13 });
  });
  it('her üründe ad ve sıfırdan büyük fiyat var', () => {
    expect(items.length).toBeGreaterThan(1200);
    expect(items.every((x) => x.name && x.price > 0)).toBe(true);
  });
  it('büyük harfli ve Türkçe karaktersiz adları bulur', () => {
    expect(searchIzmar(items, 'biber salçası 800').map((x) => x.name)).toContain('ACI BIBER SALCASI 800 GR KARATEKE');
    expect(searchIzmar(items, '  ')).toEqual([]);
  });
  it('tartılı ürünün fiyatı kilo fiyatıdır', () => {
    const item = items.find((x) => x.name === 'DANA KIYMALIK ET')!;
    const line = { item, count: 2, used: 100 };
    expect(lineTotal(line)).toBe(325);
    expect(bought(line)).toBe(500);
    expect(lineUsed(line)).toBe(65);
  });
  it('alınandan fazlası kullanılmış sayılmaz', () => {
    const item = items.find((x) => x.name === 'TAT NOHUT 1 KG')!;
    expect(lineUsed({ item, count: 1, used: 5000 })).toBe(70);
  });
});
