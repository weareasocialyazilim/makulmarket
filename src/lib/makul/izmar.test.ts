import { describe, expect, it } from 'vitest';
import data from '@/content/izmar.json';
import { bought, izmarExample, izmarItems, izmarTotals, lineTotal, lineUsed, searchIzmar, type IzmarRow } from './izmar';
import { parseIzmarCsv, parseIzmarDate } from './izmar-csv';
import { izmarDish, izmarStaples } from './izmar-recipes';
import { recipes } from './index';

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

describe('tariflerin İZMAR karşılığı', () => {
  const staples = izmarStaples(items);
  const priced = (id: string, servings = 4) => izmarDish(Object.values(recipes).find((r) => r.name === id)!, servings, staples);

  it('her tarif malzemesinin kuralı var', () => {
    const used = new Set(Object.values(recipes).flatMap((r) => Object.keys(r.ingredients)));
    expect([...used].filter((id) => !(id in staples))).toEqual([]);
  });
  it('bütün malzemeleri bulunan yemekte eksik yok', () => {
    const d = priced('Pirinç pilavı');
    expect(d.missing).toEqual([]);
    expect(izmarTotals(d.lines)).toEqual({ packs: 260, used: 31.4 });
  });
  it('listede olmayan malzemeyi eksik sayar, benzer adlı ürüne bağlamaz', () => {
    expect(priced('Karnıyarık').missing.sort()).toEqual(['biber', 'domates', 'patlican', 'sarimsak', 'sogan']);
  });
  it('kişi sayısı artınca paket sayısı ve kullanılan miktar artar', () => {
    const beans = priced('Etli kuru fasulye', 12).lines[0];
    expect([beans.count, beans.used]).toEqual([2, 1200]);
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
