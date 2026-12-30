import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import hal from '@/content/hal.json';
import izmar from '@/content/izmar.json';
import { IZMIR, addProducts, allAreas, catalog, engine, fullCatalog, izmirData, parseShoppingList, recipes, setArea, setIzmir, staples } from './index';
import { createIzmir, shelfOf, type IzmirFile } from './izmir';
import { isIzmarId, isShelfId } from './matching';
import { initialState, restoreState } from './state';

const file = { ...izmar, hal } as unknown as IzmirFile;
const sampleArea = fullCatalog.areas[0];
const mealOf = (name: string, servings = 4) => ({ recipe: Object.values(recipes).find((r) => r.name === name)!.id, servings, swaps: [] });
const quoteOf = (name: string, servings = 4) => engine.quote(engine.buildCart([mealOf(name, servings)], {}, []), { delivery: false })[0];
const lacks = (name: string) => engine.ingredientsOf(mealOf(name)).map((i) => i.product).filter((p) => !engine.hasPrice(p));
const byName = (name: string) => Object.values(catalog.products).find((p) => p.name.toLocaleUpperCase('tr') === name || p.titles?.[0]?.toLocaleUpperCase('tr') === name)!;

describe('İzmir', () => {
  beforeAll(() => {
    setIzmir(file);
    setArea(IZMIR);
  });
  afterAll(() => setArea(sampleArea));

  it('tek market vardır, örnek market ve ürün yoktur', () => {
    expect(allAreas).toContain(IZMIR);
    expect(catalog.markets.map((m) => m.name)).toEqual(['İZMAR']);
    const others = Object.keys(catalog.products).filter((id) => isShelfId(id) && !isIzmarId(id));
    expect(others).toEqual([]);
    expect(Object.values(catalog.products).every((p) => p.prices.length === 1)).toBe(true);
  });
  it('örnek raftan gelen ürün buraya karışmaz, İZMAR ürünü de oraya', () => {
    const own = Object.values(catalog.products).find((p) => isIzmarId(p.id))!;
    const sample = { ...own, id: 'zabc123', prices: [1] };
    addProducts([own, sample], ['a']);
    expect(catalog.products.zabc123).toBeUndefined();
    setArea(sampleArea);
    expect(catalog.products[own.id]).toBeUndefined();
    expect(catalog.markets.some((m) => m.name === 'İZMAR')).toBe(false);
    setArea(IZMIR);
    expect(catalog.products[own.id].prices).toEqual(own.prices);
  });
  it('nohut, bulgur ve yoğurt: paketler 193 TL, kullanılan miktar 79,13 TL', () => {
    const items = ([['TAT NOHUT 1 KG', 400], ['TAT PİLAVLIK BULGUR 1 KG', 250], ['BADEMLİ KOOP. YOĞURT 500 G', 250]] as const).map(([name, used]) => ({ p: byName(name), used }));
    expect(items.reduce((t, { p }) => t + p.prices[0]!, 0)).toBeCloseTo(193);
    expect(items.reduce((t, { p, used }) => t + (p.prices[0]! * (used / 1000)) / p.pack, 0)).toBeCloseTo(79.13, 1);
  });
  it('pirinç pilavının bütün malzemesi listededir, paketleri tutar', () => {
    expect(lacks('Pirinç pilavı')).toEqual([]);
    const cart = engine.buildCart([mealOf('Pirinç pilavı')], {}, []);
    const packs = cart.reduce((t, x) => t + catalog.products[x.product].prices[0]! * x.count, 0);
    expect(quoteOf('Pirinç pilavı').total).toBeCloseTo(packs);
    // 170 tereyağı, 65 pirinç, 30 tuz
    expect(packs).toBe(265);
  });
  it('listede olmayan malzeme fiyatsız kalır, tutara girmez', () => {
    expect(lacks('Karnıyarık').sort()).toEqual(['biber', 'domates', 'patlican', 'sarimsak', 'sogan']);
    const q = quoteOf('Karnıyarık');
    expect(q.items.every((x) => engine.hasPrice(x.product))).toBe(true);
    expect(staples().some((p) => p.id === 'gogus' || p.id === 'domates')).toBe(false);
  });
  it('kişi sayısı iki katına çıkınca yemeğe giren tutar da çıkar', () => {
    expect(engine.costPerPerson(mealOf('Etli kuru fasulye', 8))).toBeCloseTo(engine.costPerPerson(mealOf('Etli kuru fasulye', 4)));
    expect(quoteOf('Etli kuru fasulye', 12).total).toBeGreaterThan(quoteOf('Etli kuru fasulye', 4).total);
  });
  it('benzerlerinin üçte birinden ucuz, belli ki yanlış fiyatı seçmez', () => {
    const cay = catalog.products.cay;
    expect((cay.prices[0]! / cay.pack) * 1000).toBeGreaterThan(100);
  });
  it('aynı adla iki fiyat varsa yükseğini gösterir', () => {
    const w = createIzmir({ ...file, items: [['ŞEKER 1 KG', 50], ['ŞEKER 1 KG', 60]] as IzmirFile['items'] }, []);
    expect(Object.values(w.catalog.products).map((p) => p.prices[0])).toEqual([60]);
  });
  it('reyonları ada göre bulur', () => {
    expect(['tam yagli sut 1 lt', 'gezen tavuk yumurtasi', 'bardak ayran', 'dana kiymalik et', 'bulasik deterjani'].map(shelfOf)).toEqual(['sut', 'sut', 'icecek', 'et', 'ev']);
  });
  it('arama listenin tamamındadır; tavuk eti bulunmaz', () => {
    const { shelf } = izmirData()!;
    const q = { sort: 'onerilen' as const, area: IZMIR, page: 0 };
    expect(shelf.search({ ...q, text: 'pirinç' }).total).toBeGreaterThan(3);
    expect(shelf.search({ ...q, text: '', category: 'sebze' }).total).toBe(0);
  });
  it('yazılan liste İzmir ürünlerine çevrilir', () => {
    expect(parseShoppingList('2 kg pirinç\n1 litre süt').items.map((x) => x.product)).toEqual(['pirinc', 'sut']);
  });
  it('kayıtlı bölge ve seçim geri gelir', () => {
    const s = restoreState({ ...initialState(), area: IZMIR, choice: 'izmar' }, fullCatalog, recipes);
    expect([s.area, s.choice]).toEqual([IZMIR, 'izmar']);
  });
});
