import { describe, expect, it } from 'vitest';
import data from '@/content/izmar.json';
import { izmarItems, type IzmarRow } from './izmar';
import { parseIzmarCsv, parseIzmarDate } from './izmar-csv';
import { izmarStaples } from './izmar-recipes';
import { recipes } from './index';

const items = izmarItems(data.items as IzmarRow[]);

describe('İZMAR listesi', () => {
  it('her üründe ad ve sıfırdan büyük fiyat var', () => {
    expect(items.length).toBeGreaterThan(1200);
    expect(items.every((x) => x.name && x.price > 0)).toBe(true);
  });
});

describe('tariflerin İZMAR karşılığı', () => {
  const staples = izmarStaples(items);

  it('her tarif malzemesinin kuralı var', () => {
    const used = new Set(Object.values(recipes).flatMap((r) => Object.keys(r.ingredients)));
    expect([...used].filter((id) => !(id in staples))).toEqual([]);
  });
  it('işlenmiş ve başka ürünler temel malzeme sayılmaz', () => {
    const make = (names: string[]) => izmarStaples(izmarItems(names.map((n) => [n, 10])));
    const s = make(['TAT KIRIK PİRİNÇ 1 KG', 'PAKMAYA PİRİNÇ UNU 500 GR', 'KARANOHUT UNU 500 G', 'PINAR BADEM SÜTÜ 1 LT', 'BULAŞIK MAKİNESİ TUZU 1 KG', 'HALK EKMEK KARAKILÇIK BUĞDAY UNLU EKMEK 1000 G.']);
    expect(Object.values(s).flat()).toEqual([]);
  });
});

describe('portaldan yenileme', () => {
  const csv = (n: number, head = '_id,Stok Kodu,Stok Adı,BR,Fiyat') => [`\uFEFF${head}`, ...Array.from({ length: n }, (_, i) => `${i},x,"ÜRÜN, ${i}  1 KG",${i ? 'AD' : 'Kg'},153.900000000000005`)].join('\r\n');
  it('CSV satırlarını okur', () => {
    expect(parseIzmarCsv(csv(700)).slice(0, 2)).toEqual([['ÜRÜN, 0 1 KG', 153.9, 1], ['ÜRÜN, 1 1 KG', 153.9]]);
  });
  it('yarım ya da biçimi değişmiş dosyayı kabul etmez', () => {
    expect(() => parseIzmarCsv(csv(50))).toThrow('50 ürün');
    expect(() => parseIzmarCsv(csv(700, '_id,Stok Kodu,Ad,BR,Fiyat'))).toThrow('Stok Adı');
    expect(() => parseIzmarCsv('<html>hata</html>')).toThrow();
  });
  it('portal sayfasındaki tarihi okur', () => {
    expect(parseIzmarDate('<th>Son güncellenen Veri</th>\n<td> 28 Aralık, 2026</td>')).toBe('2026-12-28');
    expect(() => parseIzmarDate('<p>bakım</p>')).toThrow('tarihi');
  });
});
