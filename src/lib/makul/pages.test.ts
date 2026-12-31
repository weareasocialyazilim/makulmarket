import { describe, expect, it } from 'vitest';
import content from '@/content/pages.json';
import { engine, recipes } from './index';
import { PATHS, collections, dishesOf, menus, relatedTo, totalAmounts, mealOf } from './pages';

describe('yemek ve menü sayfaları', () => {
  it('her yemeğin ayrı bir adresi var', () => {
    const slugs = Object.values(recipes).map((r) => r.slug);
    expect(slugs.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s))).toBe(true);
    expect(new Set(PATHS).size).toBe(PATHS.length);
    expect(slugs).toHaveLength(53);
  });
  it('içerikteki bütün yemekler ve malzemeler tanınıyor', () => {
    const ids = [...collections.flatMap((c) => c.ids ?? []), ...menus.flatMap((m) => m.days.flat())];
    expect(ids.filter((id) => !recipes[id])).toEqual([]);
    const products = new Set(Object.values(recipes).flatMap((r) => Object.keys(r.ingredients)));
    const rules = content.collections.flatMap((c) => [...(c.rule?.with ?? []), ...(c.rule?.without ?? [])]);
    expect(rules.filter((p) => !products.has(p))).toEqual([]);
    expect(menus.every((m) => m.days.length === 7)).toBe(true);
  });
  it('derlemeler kuralına uyuyor', () => {
    const by = (slug: string) => dishesOf(engine, collections.find((c) => c.slug === slug)!);
    for (const c of collections) expect(dishesOf(engine, c).length).toBeGreaterThan(3);
    expect(by('etsiz-yemekler').some((r) => 'kiyma' in r.ingredients || 'but' in r.ingredients)).toBe(false);
    expect(by('kiymali-yemekler').every((r) => 'kiyma' in r.ingredients)).toBe(true);
  });
  it('etsiz menüde et yok', () => {
    const m = menus.find((x) => x.slug.startsWith('etsiz'))!;
    expect(m.days.flat().filter((id) => ['kiyma', 'kusbasi', 'gogus', 'but'].some((p) => p in recipes[id].ingredients))).toEqual([]);
  });
  it('benzer yemekler kendisini içermez, toplam malzeme doğru', () => {
    expect(relatedTo(recipes.karniyarik)).toHaveLength(4);
    expect(relatedTo(recipes.karniyarik)).not.toContain(recipes.karniyarik);
    expect(new Map(totalAmounts(engine, [mealOf('menemen', 4), mealOf('menemen', 2)])).get('yumurta')).toBe(12);
  });
});
