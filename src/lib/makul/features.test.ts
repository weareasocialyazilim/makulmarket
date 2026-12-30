import { describe, expect, it } from 'vitest';
import { createDailyLimit } from '../daily-limit';
import { mealWarnings } from './allergens';
import { cleanDishName, restoreOwnDish, toDraft } from './dish-draft';
import { leftoverIdeas, leftoversOf } from './leftovers';
import { catalog, engine, formatCount, parseShoppingList, recipes, searchWords, type Meal } from './index';
import { tidyPhotoText } from './shopping-list';
import { initialState, remember, restoreState } from './state';

const read = (text: string) => {
  const { items, unknown } = parseShoppingList(text);
  return { items: Object.fromEntries(items.map((x) => [x.product, x.count])), sure: items.every((x) => x.sure), unknown };
};

describe('yazılı liste', () => {
  it('satırları ve miktarları okur', () => {
    expect(read('2 kg domates\n1 litre süt\n10 yumurta')).toEqual({ items: { domates: 8, sut: 1, yumurta: 1 }, sure: true, unknown: [] });
    expect(read('1,5 kg patates, yarım kilo kıyma')).toMatchObject({ items: { patates: 6, kiyma: 2 }, unknown: [] });
    expect(read("10'lu yumurta").items).toEqual({ yumurta: 1 });
    expect(read('2 paket 500 g makarna').items).toEqual({ makarna: 2 });
    expect(read('30 yumurta').items).toEqual({ yumurta: 3 });
  });
  it('tek satıra yazılmış ürünleri ayırır', () => {
    expect(read('2 kg domates 1 kg soğan').items).toEqual({ domates: 8, sogan: 4 });
  });
  it('farklı ya da belirsiz ürünü sessizce eklemez', () => {
    expect(read('laktozsuz süt')).toMatchObject({ items: {}, unknown: ['laktozsuz süt'] });
    expect(read('glutensiz makarna\nbadem sütü').items).toEqual({});
    expect(read('Pınar süt').sure).toBe(false);
    expect(read('avokado').unknown).toEqual(['avokado']);
    expect(read('5000 kg domates').items.domates).toBeLessThanOrEqual(60);
  });
  it('art arda söylenen ürünleri miktarıyla ayırır', () => {
    expect(read('iki kilo domates bir kilo soğan süt ekmek on beş yumurta')).toEqual({ items: { domates: 8, sogan: 4, sut: 1, ekmek: 1, yumurta: 2 }, sure: true, unknown: [] });
    expect(read('domates 2 kg soğan 1 kg').items).toEqual({ domates: 8, sogan: 4 });
    expect(read('iki yüz elli gram kıyma').items).toEqual({ kiyma: 1 });
    expect(parseShoppingList('süt soğan').items.map((x) => x.text)).toEqual(['süt', 'soğan']);
    expect(searchWords('2 paket 4 numara bebek bezi')).toBe('4 numara bebek bezi');
    expect(read('yirmi yumurta').items).toEqual({ yumurta: 2 });
  });
  it('yanlış yazılanı önerir, kesin saymaz', () => {
    expect(read('1 kg domtes\ncimon')).toMatchObject({ items: { domates: 4, limon: 4 }, sure: false, unknown: [] });
    expect(read('yüz havlusu').unknown).toEqual(['yüz havlusu']);
  });
  it('fotoğraftan okunan metni toparlar', () => {
    expect(tidyPhotoText('2 k4 domates\n| kg soğan\nS00 gr kıyma\nLimon S adet\n~ -\n• Şeker\n1litre süt')).toBe('2 kg domates\n1 kg soğan\n500 gr kıyma\nLimon 5 adet\nŞeker\n1litre süt');
  });
  it('sitenin kendi listesini aynen geri okur', () => {
    const cart = Object.keys(catalog.products).map((product) => ({ product, count: 2, for: [] }));
    const text = ['Makul Market alışveriş listesi (örnek)', '', 'B Market', ...cart.map((x) => `- ${catalog.products[x.product].name}: ${formatCount(catalog, x.product, x.count)}`)].join('\n');
    const back = read(text);
    expect(back.unknown).toEqual([]);
    expect(back.items).toEqual(Object.fromEntries(cart.map((x) => [x.product, x.count])));
  });
});

describe('önceki sepetler', () => {
  const basket = (at: number) => ({ at, meals: [], extra: { sut: 1 }, atHome: [] });
  const DAY = 86_400_000;
  it('günde bir, en çok dört sepet tutar', () => {
    const now = Date.now();
    let h = remember([], basket(now - 9 * DAY));
    for (let i = 8; i >= 0; i--) h = remember(h, basket(now - i * DAY));
    expect(h).toHaveLength(4);
    expect(remember(h, basket(now))).toHaveLength(4);
  });
  it('bozuk kaydı ayıklar', () => {
    const history = [basket(Date.now() - DAY), { at: 'x' }, { ...basket(Date.now()), extra: { yok: 3 } }, null];
    const s = restoreState(JSON.parse(JSON.stringify({ ...initialState(), history })), catalog, recipes);
    expect(s.history.map((x) => x.extra)).toEqual([{ sut: 1 }]);
  });
});

describe('artanı değerlendir', () => {
  const meals: Meal[] = [{ recipe: 'fasulye', servings: 4, swaps: [] }];
  const cart = engine.buildCart(meals, {}, []);
  it('paketten artan miktarı bulur', () => {
    const left = leftoversOf(engine, meals, cart);
    expect(left.fasulye).toBeCloseTo(1 - recipes.fasulye.ingredients.fasulye);
  });
  it('planda olan yemeği önermez, artanı aşan miktar yazmaz', () => {
    const left = leftoversOf(engine, meals, cart);
    const ideas = leftoverIdeas(engine, { meals, cart, extra: {}, atHome: [], servings: 4 });
    expect(ideas.map((x) => x.recipe)).not.toContain('fasulye');
    for (const u of ideas.flatMap((x) => x.uses)) expect(u.amount).toBeLessThanOrEqual(left[u.product] + 1e-9);
  });
});

describe('listede olmayan yemek', () => {
  const raw = {
    is_dish: true,
    ingredients: [
      { product: 'un', amount: 0.5 }, { product: 'kiyma', amount: 900 }, { product: 'deterjan', amount: 1 },
      { product: 'karides', amount: 0.3 }, { product: '__proto__', amount: 1 }, { product: 'tuz', amount: -1 },
    ],
    missing: ['Nane (kuru)', '<b>yufka</b>', 7],
  };
  const own = toDraft('Mantı', raw, catalog)!;
  it('taslağı doğrular, eksik malzemeyi gizlemez', () => {
    expect(own.ingredients).toEqual({ un: 0.5, kiyma: 3 });
    expect(own.missing).toEqual(['Nane kuru', 'b yufka b', 'karides', 'proto']);
    expect(toDraft('x', { ...raw, is_dish: false }, catalog)).toBeNull();
    expect(toDraft('x', 'merhaba', catalog)).toBeNull();
  });
  it('yalnızca yemek adına benzeyen yazıyı kabul eder', () => {
    expect(cleanDishName('  Hünkâr  beğendi ')).toBe('Hünkâr beğendi');
    for (const bad of ['', 'a', '{"x":1}', 'http://x.co', 'a'.repeat(61), 5]) expect(cleanDishName(bad)).toBeNull();
  });
  it('sepete girer, bilinen alerjeni uyarır ve kayıttan geri gelir', () => {
    const meal: Meal = { recipe: '', own, servings: 8, swaps: [] };
    expect(engine.buildCart([meal], {}, []).find((x) => x.product === 'un')).toMatchObject({ count: 1, for: ['Mantı'] });
    expect(mealWarnings(engine, meal, ['gluten'])).toEqual([{ allergen: 'gluten', level: 'contains' }]);
    const s = restoreState(JSON.parse(JSON.stringify({ ...initialState(), meals: [meal, { recipe: '', own: { name: 'x' } }] })), catalog, recipes);
    expect(s.meals).toEqual([meal]);
    expect(restoreOwnDish({ name: 'Mantı', ingredients: {} }, catalog)).toBeNull();
  });
});

describe('günlük sınır', () => {
  it('kişi başı ve toplam sınırı uygular, ertesi gün sıfırlar', () => {
    let now = Date.UTC(2026, 0, 1, 12);
    const take = createDailyLimit(2, 3, () => now);
    expect([take('a'), take('a'), take('a'), take('b'), take('c')]).toEqual([true, true, false, true, false]);
    now += 86_400_000;
    expect(take('a')).toBe(true);
  });
});

describe('soya sosu', () => {
  it('teriyakide soya ve gluten uyarısı verir, listeden okunur', () => {
    const meal: Meal = { recipe: 'r2', servings: 4, swaps: [] };
    expect(mealWarnings(engine, meal, ['soya', 'gluten'])).toEqual([
      { allergen: 'soya', level: 'contains' },
      { allergen: 'gluten', level: 'contains' },
    ]);
    expect(engine.buildCart([meal], {}, []).find((x) => x.product === 'soya')?.count).toBe(1);
  });
});
