import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import hal from '@/content/hal.json';
import izmar from '@/content/izmar.json';
import { isKnownToContain } from './allergens';
import { menuForBudget, type MenuAsk } from './budget-menu';
import { halPart } from './hal';
import { IZMIR, engine, fullCatalog, izmirData, recipes, setArea, setIzmir } from './index';
import type { IzmirFile } from './izmir';

const atHome = ['yag', 'tuz', 'pul'];
const make = (x: Partial<MenuAsk> = {}) => menuForBudget(engine, izmirData()!.hal.prices, { servings: 4, budget: 1500, atHome, delivery: false, ...x });
const costOf = (days: (string | null)[], servings = 4) => engine.planCost({ days, servings, swaps: [] }, atHome, { delivery: false });

describe('bütçeye göre menü, örnek marketler', () => {
  const s = (budget: number, servings = 4, delivery = true) => menuForBudget(engine, {}, { servings, budget, atHome, delivery });
  it('her bölgede çalışır, teslimat dahil bütçeyi aşmaz', () => {
    for (const area of fullCatalog.areas) {
      setArea(area);
      for (const servings of [1, 4, 8])
        for (const budget of [150, 600, 1500, 4000]) {
          const m = s(budget, servings);
          if (m.filled) expect(engine.planCost({ days: m.days, servings, swaps: [] }, atHome, { delivery: true })).toBeLessThanOrEqual(budget);
          if (m.filled < 7) expect(m.weekFrom).toBeGreaterThan(budget);
        }
    }
    setArea(fullCatalog.areas[0]);
    expect(s(4000).filled).toBe(7);
  });
});

describe('bütçeye göre menü, hal fiyatlı bölge', () => {
  beforeAll(() => {
    setIzmir({ ...izmar, hal } as unknown as IzmirFile);
    setArea(IZMIR);
  });
  afterAll(() => setArea(fullCatalog.areas[0]));

  it('4 kişi, 1.500 TL: yedi farklı yemek, bütçeyi aşmaz', () => {
    const m = make();
    expect(m.filled).toBe(7);
    expect(new Set(m.days).size).toBe(7);
    expect(costOf(m.days)).toBeLessThanOrEqual(1500);
  });
  it('her malzemenin İZMAR ya da hal fiyatı vardır, tavuklu yemek girmez', () => {
    for (const id of make({ budget: 5000 }).days) {
      const needs = engine.ingredientsOf({ recipe: id!, servings: 4, swaps: [] }).filter((i) => !engine.hasPrice(i.product));
      expect(halPart(Object.fromEntries(needs.map((i) => [i.product, i.amount])), izmirData()!.hal.prices).missing).toEqual([]);
      expect(Object.keys(recipes[id!].ingredients)).not.toContain('gogus');
    }
  });
  it('hiçbir bütçede ve kişi sayısında bütçe aşılmaz', () => {
    for (const servings of [1, 2, 4, 7, 12])
      for (const budget of [50, 300, 700, 1200, 2500]) {
        const m = make({ servings, budget });
        expect(costOf(m.days, servings)).toBeLessThanOrEqual(budget);
        expect(m.days.filter(Boolean)).toHaveLength(m.filled);
        if (m.filled < 7) expect(m.weekFrom).toBeGreaterThan(budget);
      }
  });
  it('bütçe yetmezse gün boş kalır, söylenen en düşük tutar yeter', () => {
    const low = make({ budget: 300 });
    expect(low.filled).toBeGreaterThan(0);
    expect(low.filled).toBeLessThan(7);
    expect(make({ budget: low.weekFrom! }).filled).toBe(7);
    expect(make({ budget: low.weekFrom! - 1 }).filled).toBeLessThan(7);
    expect(make({ budget: 1 }).filled).toBe(0);
  });
  it('hafta dengelidir', () => {
    const has = (id: string, list: string[]) => list.some((p) => recipes[id].ingredients[p]);
    const days = make({ budget: 2000 }).days as string[];
    const meat = days.filter((id) => has(id, ['kiyma', 'kusbasi'])).length;
    expect(meat).toBeGreaterThanOrEqual(2);
    expect(meat).toBeLessThanOrEqual(3);
    expect(days.filter((id) => recipes[id].name.includes('çorba')).length).toBeLessThanOrEqual(1);
  });
  it('yeni menü istenince yemekler değişir', () => {
    const first = make({ budget: 2000 }).days as string[];
    const second = make({ budget: 2000, shown: Object.fromEntries(first.map((id) => [id, 1])) }).days as string[];
    expect(second.filter((id) => first.includes(id)).length).toBeLessThanOrEqual(3);
  });
  it('kişinin alerjenini içerdiği bilinen yemek girmez', () => {
    const m = make({ budget: 3000, allow: (x) => !isKnownToContain(engine, x, ['sut']) });
    for (const id of m.days) if (id) expect(isKnownToContain(engine, { recipe: id, servings: 4, swaps: [] }, ['sut'])).toBe(false);
  });
  it('boş günleri doldururken seçilmiş yemekler yerinde kalır', () => {
    const keep = [null, 'fasulye', null, null, 'sote', null, null];
    const m = make({ keep, budget: 2500 });
    expect(m.days[1]).toBe('fasulye');
    expect(m.days[4]).toBe('sote');
    expect(new Set(m.days).size).toBe(7);
    expect(costOf(m.days)).toBeLessThanOrEqual(2500);
  });
});
