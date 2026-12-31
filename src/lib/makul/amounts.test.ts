import { describe, expect, it } from 'vitest';
import { formatAmount } from './format';
import { engine, recipes } from './index';

describe('ölçüler ve kişi sayısı', () => {
  const show = (id: string, x: number) => formatAmount(engine.catalog, id, x);

  it('bölünen ürünleri çeyreğe, yumurtayı taneye yuvarlar', () => {
    expect(show('maydanoz', 0.5)).toBe('yarım demet');
    expect(show('sarimsak', 0.25)).toBe('çeyrek baş');
    expect(show('sarimsak', 0.8)).toBe('1 baş');
    expect(show('ekmek', 1.25)).toBe('1,25 adet');
    expect(show('yumurta', 1.5)).toBe('2 adet');
    expect(show('domates', 0.8)).toBe('800 g');
    expect(show('domates', 1.6)).toBe('1,6 kg');
  });

  it('her yemekte paket sayısı ihtiyacı karşılar ve bir paketten fazla artmaz', () => {
    for (const id of Object.keys(recipes)) {
      const one = engine.costPerPerson({ recipe: id, servings: 1, swaps: [] });
      for (let servings = 1; servings <= 12; servings++) {
        const meal = { recipe: id, servings, swaps: [] };
        expect(engine.costPerPerson(meal)).toBeCloseTo(one, 6);
        const cart = engine.buildCart([meal], {}, []);
        for (const [p, four] of Object.entries(recipes[id].ingredients)) {
          const need = (four * servings) / 4;
          const got = cart.find((x) => x.product === p)!.count * engine.catalog.products[p].pack;
          expect(got).toBeGreaterThan(need - 1e-6);
          expect(got - need).toBeLessThan(engine.catalog.products[p].pack);
        }
      }
    }
  });
});
