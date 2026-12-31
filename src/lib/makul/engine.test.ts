import { describe, expect, it } from 'vitest';
import { createEngine } from './engine';
import { ALLERGENS, isKnownToContain, mealWarnings, productWarnings, type AllergenId } from './allergens';
import { catalog, engine, recipes, swapTable } from './index';
import { hasNutrition, nutritionPerPerson } from './nutrition';
import { initialState, restoreState } from './state';
import type { Catalog, Plan, Product } from './types';

const product = (id: string, prices: (number | null)[], pack = 1): Product => ({
  id, name: id, category: 'temel', unit: 'kg', pack, packLabel: '1 paket', prices,
});
const door = { name: 'Kurye', time: 'bugün' };
const small: Catalog = {
  isSample: true,
  areas: ['a'],
  markets: [
    { id: 'x', name: 'X', areas: ['a'], extraFee: 5, delivery: [{ ...door, min: 100, fee: 30, freeOver: 300 }] },
    { id: 'y', name: 'Y', areas: ['a'], extraFee: 0, delivery: [{ ...door, min: 200, fee: 10, freeOver: 0 }, { ...door, min: 50, fee: 60, freeOver: 0 }] },
  ],
  products: { un: product('un', [50, 40]), et: product('et', [100, 200]), su: product('su', [10, null]) },
};
const e = createEngine(small, {}, {});
const line = (p: string, count: number) => ({ product: p, count, for: [] });
const on = { delivery: true };

describe('teslimat ve ücretler', () => {
  it('teslimatı ve ek ücreti toplama katar', () => {
    const o = e.order(0, [line('un', 3)], on);
    expect(o).toMatchObject({ ok: true, subtotal: 150, fee: 30, extraFee: 5, total: 185 });
  });
  it('minimum sepetin altında siparişi kapatır ve eksik tutarı söyler', () => {
    const o = e.order(0, [line('un', 1)], on);
    expect(o.ok).toBe(false);
    expect(o.delivery?.short).toBe(50);
  });
  it('sınır tam tutunca minimum ve ücretsiz teslimat geçerli olur', () => {
    expect(e.order(0, [line('un', 2)], on).ok).toBe(true);
    expect(e.order(0, [line('un', 6)], on).fee).toBe(0);
  });
  it('kuruş toplamı tam sınıra denk gelince kayan nokta hatasıyla reddetmez', () => {
    const o = engine.order(0, [line('makarna', 3), line('patates', 1), line('yag', 3)], on);
    expect(o.subtotal).toBe(400);
    expect(o.fee).toBe(49.9);
  });
  it('kullanılabilen en ucuz teslimatı seçer, kullanıcının seçimine uyar', () => {
    expect(e.order(1, [line('un', 2)], on).fee).toBe(60);
    expect(e.order(1, [line('un', 5)], on).fee).toBe(10);
    expect(e.order(1, [line('un', 5)], on, 1).fee).toBe(60);
  });
  it('mağazadan alırken ücret ve minimum aramaz', () => {
    expect(e.order(0, [line('un', 1)], { delivery: false })).toMatchObject({ ok: true, total: 50 });
  });
});

describe('ne zaman lazım', () => {
  const timed = createEngine({ ...small, markets: [
    { ...small.markets[0], delivery: [{ ...door, kind: 'now', min: 100, fee: 30, freeOver: 0 }, { ...door, kind: 'slot', min: 100, fee: 5, freeOver: 0 }] },
    { ...small.markets[1], delivery: [{ ...door, min: 50, fee: 0, freeOver: 0 }] },
  ] }, {}, {});
  const cart = [line('un', 4)];
  it('yalnızca istenen zamandaki teslimatı sayar', () => {
    expect(timed.order(0, cart, { ...on, when: 'any' }).fee).toBe(5);
    expect(timed.order(0, cart, { ...on, when: 'now' }).fee).toBe(30);
    // Eski seçim yeni zamana uymuyorsa geçersizdir
    expect(timed.order(0, cart, { ...on, when: 'now' }, 1).delivery?.index).toBe(0);
  });
  it('türü bilinmeyen teslimatı hemen ya da randevulu saymaz', () => {
    expect(timed.quote(cart, { ...on, when: 'now' }).map((q) => [q.info.id, q.status])).toEqual([['x', 'ok'], ['y', 'no-time']]);
    expect(timed.quote(cart, { ...on, when: 'any' })[0].info.id).toBe('y');
  });
  it('mağazadan alırken zamana bakmaz', () => {
    expect(timed.quote(cart, { delivery: false, when: 'now' }).every((q) => q.status === 'ok')).toBe(true);
  });
  it('uydurma kayıt değerini almaz', () => {
    expect(restoreState({ when: 'dun' }, catalog, recipes).when).toBe('any');
    expect(restoreState({ when: 'slot' }, catalog, recipes).when).toBe('slot');
  });
});

describe('market karşılaştırması', () => {
  it('minimumun altındaki marketi ucuz olsa da öne almaz', () => {
    const q = e.quote([line('un', 1), line('su', 5)], on);
    expect(q[0].info.id).toBe('x');
    expect(q[1].status).toBe('below-min');
  });
  it('eksik ürünü başka marketten tamamlar, olmuyorsa eksik sayar', () => {
    const ok = e.quote([line('un', 5), line('su', 10)], on).find((x) => x.info.id === 'y')!;
    expect(ok.status).toBe('ok');
    expect(ok.comparable).toBe(210 + 135);
    const no = e.quote([line('un', 5), line('su', 1)], on).find((x) => x.info.id === 'y')!;
    expect(no.status).toBe('incomplete');
  });
  it('bölünmüş sepette iki sipariş de minimumu geçer ve bütün ürünler vardır', () => {
    const cart = [line('un', 6), line('et', 3)];
    const s = e.split(cart, on)!;
    expect(s.orders.every((o) => o.ok)).toBe(true);
    expect(s.orders.flatMap((o) => o.items)).toHaveLength(2);
    expect(s.total).toBe(300 + 5 + 240 + 10);
  });
});

describe('hiçbir market sepeti eksiksiz veremeyince', () => {
  it('iki marketli sipariş yine bulunur', () => {
    const cut = <T,>(x: T[]) => x.slice(0, 4);
    const four: Catalog = { ...catalog, markets: cut(catalog.markets), products: Object.fromEntries(Object.values(catalog.products).map((p) => [p.id, { ...p, prices: cut(p.prices) }])) };
    const engine = createEngine(four, recipes, swapTable);
    const cart = [line('kagit', 1), line('pul', 1), line('ispanak', 1), line('deterjan', 3)];
    expect(engine.quote(cart, on).some((q) => q.status === 'ok')).toBe(false);
    const s = engine.split(cart, on)!;
    expect(s.orders.every((o) => o.ok)).toBe(true);
    expect(s.orders.flatMap((o) => o.items)).toHaveLength(4);
    expect(s.total).toBe(600.9);
    // Toplam 0 ya da eksik tutar değil, iki siparişin toplamıdır
    expect(engine.bestTotal(cart, on)).toMatchObject({ total: 600.9, split: { total: 600.9 } });
  });
  it('sepeti kimse tamamlayamıyorsa toplam uydurmaz', () => {
    expect(e.bestTotal([line('su', 1)], on)).toBeNull();
    expect(e.bestTotal([], on)).toBeNull();
  });
  it('tek market yetiyorsa onun toplamını verir', () => {
    const cart = [line('un', 5), line('su', 10)];
    expect(e.bestTotal(cart, on)).toEqual({ total: e.quote(cart, on)[0].comparable, split: null });
  });
});

describe('yemekten sepete', () => {
  const meal = (recipe: string, servings = 4) => ({ recipe, servings, swaps: [] });
  it('ortak malzemeyi toplayıp pakete yuvarlar', () => {
    const cart = engine.buildCart([meal('fasulye'), meal('nohut')], {}, []);
    expect(cart.find((x) => x.product === 'kusbasi')?.count).toBe(2);
    expect(cart.find((x) => x.product === 'sogan')).toMatchObject({ count: 2, for: ['Etli kuru fasulye', 'Etli nohut'] });
  });
  it('evde olanı almaz, elle ekleneni katar', () => {
    const cart = engine.buildCart([meal('pilav')], { cay: 2 }, ['pirinc']);
    expect(cart.map((x) => x.product).sort()).toEqual(['cay', 'tereyag', 'tuz']);
  });
  it('kişi başı maliyet kişi sayısından bağımsızdır', () => {
    expect(engine.costPerPerson(meal('karniyarik', 8))).toBeCloseTo(engine.costPerPerson(meal('karniyarik', 2)));
  });
});

describe('cümleden yemek çıkarma', () => {
  it.each([
    ['4 kişilik karnıyarık ve pilav', 4, ['karniyarik', 'pilav']],
    ['altı kişilik KURU FASULYE', 6, ['fasulye']],
    ['akşama pilavla tavuk sote', null, ['pilav', 'sote']],
    ['İzmir köfte, cacık', null, ['izmir', 'cacik']],
    ['100 kişilik menemen', 12, ['menemen']],
    ['bilinmeyen bir şey', null, []],
  ])('%s', (text, servings, ids) => {
    expect(engine.parseDishes(text)).toEqual({ servings, recipes: ids });
  });
});

describe('tanınmayan yemekler', () => {
  it.each([
    ['6 kişilik karnıyarık, mantı ve cacık', ['mantı']],
    ['4 kişilik karnıyarık ve pilav', []],
    ['Bu akşam lahmacun istiyorum', ['lahmacun']],
    ['karnıyarık istiyorum, 4 kişi', []],
  ])('%s', (text, unknown) => expect(engine.unknownDishes(text)).toEqual(unknown));
  it('tanınan yemeğin adındaki sözcükleri yanlışlıkla bildirmez', () => {
    for (const r of Object.values(recipes)) expect(engine.unknownDishes(r.name), r.name).toEqual([]);
  });
});

describe('haftalık plan', () => {
  const s = initialState();
  const cost = (p: Plan) => engine.planCost(p, s.atHome, on);
  it('bütçeye sığdırır ve dökümü gerçek farkla tutar', () => {
    const fitted = engine.fitBudget(s.plan, s.atHome, on);
    expect(cost(s.plan)).toBeGreaterThan(1500);
    expect(cost(fitted)).toBeLessThanOrEqual(1500);
    const saved = fitted.log!.changes.reduce((t, c) => t + c.saved, 0);
    expect(saved).toBeCloseTo(cost(s.plan) - cost(fitted));
    expect(fitted.log!.days).toEqual(s.plan.days);
  });
  it('ulaşılamayan bütçede durur ve ne kadar kaldığını söyler', () => {
    expect(engine.fitBudget({ ...s.plan, budget: 10 }, s.atHome, on).log!.short).toBeGreaterThan(0);
  });
  it('boş günleri tekrarsız ana yemekle doldurur', () => {
    const days = engine.fillEmptyDays({ ...s.plan, days: Array(7).fill(null) }, s.atHome, on).days;
    expect(new Set(days).size).toBe(7);
    expect(days.every((d) => recipes[d!].main && recipes[d!].suggest)).toBe(true);
  });
});

describe('veri tutarlılığı', () => {
  it('tariflerin ve değişimlerin bütün malzemeleri katalogda var', () => {
    const used = [...Object.values(recipes).flatMap((r) => Object.keys(r.ingredients)), ...Object.values(swapTable).map((x) => x.to), ...Object.keys(swapTable)];
    expect(used.filter((p) => !catalog.products[p])).toEqual([]);
  });
  it('her ürünün market sayısı kadar fiyatı var', () => {
    expect(Object.values(catalog.products).every((p) => p.prices.length === catalog.markets.length)).toBe(true);
  });
  it('her tarifin besin değeri hesaplanır ve makul aralıktadır', () => {
    for (const r of Object.values(recipes)) {
      expect(Object.keys(r.ingredients).filter((p) => !hasNutrition(p)), r.name).toEqual([]);
      const n = nutritionPerPerson(engine, { recipe: r.id, servings: 4, swaps: [] });
      expect(n.kcal, r.name).toBeGreaterThan(40);
      expect(n.kcal, r.name).toBeLessThan(1000);
      // Kalori, besin öğelerinden hesaplananla kabaca tutmalı
      const calc = n.protein * 4 + n.carbs * 4 + n.fat * 9;
      expect(Math.abs(calc - n.kcal), r.name).toBeLessThan(Math.max(45, n.kcal * 0.15));
    }
  });
  it('her yemek kendi adıyla bulunur', () => {
    for (const r of Object.values(recipes)) expect(engine.parseDishes(r.name).recipes, r.name).toContain(r.id);
  });
});

describe('alerjen uyarıları', () => {
  const meal = (recipe: string, swaps: string[] = []) => ({ recipe, servings: 4, swaps });
  const all = Object.keys(ALLERGENS) as AllergenId[];
  it('içerdiği bilinen alerjeni kesin, olasıyı olası olarak bildirir', () => {
    expect(mealWarnings(engine, meal('bulgur'), ['gluten', 'sut', 'balik'])).toEqual([
      { allergen: 'gluten', level: 'contains' },
      { allergen: 'sut', level: 'contains' },
    ]);
    expect(productWarnings('ekmek', ['susam'])).toEqual([{ allergen: 'susam', level: 'may' }]);
  });
  it('yalnızca seçilen alerjenlere bakar', () => {
    expect(mealWarnings(engine, meal('menemen'), [])).toEqual([]);
  });
  it('değiştirilen malzemenin uyarısı kalkar, yenisininki gelir', () => {
    expect(mealWarnings(engine, meal('pilav', ['tereyag']), ['sut'])).toEqual([]);
    expect(mealWarnings(engine, meal('fasulye', []), all).some((w) => w.level === 'contains')).toBe(false);
  });
  it('otomatik öneriler alerjen içerdiği bilinen yemeği getirmez', () => {
    const s = initialState();
    const allow = (m: Parameters<typeof isKnownToContain>[1]) => !isKnownToContain(engine, m, ['gluten']);
    const empty = { ...s.plan, days: Array(7).fill(null) };
    const days = engine.fillEmptyDays(empty, s.atHome, on, allow).days;
    expect(days.filter(Boolean).every((d) => allow(meal(d!)))).toBe(true);
    const fitted = engine.fitBudget({ ...s.plan, budget: 300 }, s.atHome, on, allow);
    const changed = fitted.days.filter((d, i) => d !== s.plan.days[i]);
    expect(changed.length).toBeGreaterThan(0);
    expect(changed.every((d) => allow(meal(d!)))).toBe(true);
  });
});

describe('kayıtlı durumu geri yükleme', () => {
  it('kaydı aynen geri verir', () => {
    const s = { ...initialState(), extra: { cay: 1 }, choice: 'a', ordered: { key: 'a|cay:1', at: 1 } };
    expect(restoreState(JSON.parse(JSON.stringify(s)), catalog, recipes)).toEqual(s);
  });
  it.each([null, 5, 'x', [], { ordered: { key: 1, at: 'x' } }, { plan: 1, meals: 'a', extra: { yok: 1, toString: 2 }, draft: [{ recipe: 'yok' }] }])(
    'bozuk kayıtta varsayılana döner: %j',
    (raw) => expect(restoreState(raw, catalog, recipes)).toEqual(initialState()),
  );
});
