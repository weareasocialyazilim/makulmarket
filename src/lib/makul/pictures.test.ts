import { existsSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import creditList from './picture-credits.json';
import kindList from './pictures.json';
import { pictureOf } from './pictures';
import type { CategoryId } from './types';

const credits = creditList as { id: string; by: string; page: string; license: string; licenseUrl: string }[];
const kinds = kindList as { id: string }[];
const file = (id: string) => `public/gorsel/${id}.webp`;
const ids = kinds.map((k) => k.id);

describe('ürün fotoğrafları', () => {
  it('her türün fotoğrafı ve kaynağı var, fazladan dosya yok', () => {
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(existsSync(file(id)), id).toBe(true);
    expect((existsSync('public/gorsel') ? readdirSync('public/gorsel') : []).map((f) => f.replace('.webp', '')).sort()).toEqual([...ids].sort());
    expect(credits.map((c) => c.id).sort()).toEqual([...ids].sort());
  });
  it('yalnızca ticari kullanıma ve değiştirmeye açık lisanslar', () => {
    for (const c of credits) {
      expect(c.license, c.id).toMatch(/^(CC0|Kamu malı|CC BY|CC BY-SA)( \d\.\d)?$/);
      expect(c.page, c.id).toMatch(/^https:\/\//);
      expect(c.licenseUrl, c.id).toMatch(/^https:\/\/creativecommons\.org\//);
      if (c.license.startsWith('CC BY')) expect(c.by, c.id).toBeTruthy();
    }
  });
  it('fotoğraflar küçük', () => {
    for (const id of ids) expect(statSync(file(id)).size, id).toBeLessThan(40_000);
  });
  it('başka reyonun fotoğrafını vermez', () => {
    const p = (name: string, category: CategoryId) => ({ id: 'yok-boyle', name, category, staple: undefined });
    expect(pictureOf(p('Domates', 'evcil'))).toBeNull();
    expect(pictureOf(p('Bilinmeyen şey', 'sebze'))).toBeNull();
  });
  it('yanıltıcı çeşide fotoğraf vermez', () => {
    const p = (name: string, category: CategoryId, staple?: string) => ({ id: 'yok-boyle', name, category, staple });
    expect(pictureOf(p('Marka A Portakal meyve suyu', 'icecek'))).toBe('/gorsel/meyvesuyu.webp');
    expect(pictureOf(p('Marka A Vişne meyve suyu', 'icecek'))).toBeNull();
    expect(pictureOf(p('Siyah zeytin', 'sut', 'zeytin'))).toBeNull();
    expect(pictureOf(p('Yeşil kırma zeytin', 'sut'))).toBe('/gorsel/zeytin.webp');
  });
});
