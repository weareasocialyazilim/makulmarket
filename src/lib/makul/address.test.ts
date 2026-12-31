import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { syncedPart, withAccountData } from '../account/sync';
import { areaFor, emptyAddress, fullAddress, isComplete, placeText, provinces, restoreAddress, shortAddress } from './address';
import { fullCatalog, IZMIR, recipes } from './index';
import { initialState, restoreState } from './state';
import { areaView, serves } from './view';

const at = (il: string, ilce: string, mahalle = '') => ({ ...emptyAddress(il), ilce, mahalle });

describe('adres', () => {
  it('81 il ve 973 ilçenin hepsinin mahalle dosyası var', () => {
    expect(provinces).toHaveLength(81);
    expect(provinces.reduce((t, p) => t + p[2].length, 0)).toBe(973);
    for (const [code, , districts] of provinces) {
      expect(existsSync(`public/adres/${code}.json`)).toBe(true);
      const places = JSON.parse(readFileSync(`public/adres/${code}.json`, 'utf8'));
      expect(Object.keys(places).sort()).toEqual([...districts].sort());
      for (const d of districts) expect(places[d].length, d).toBeGreaterThan(0);
    }
  });

  it('örnek veride İzmir İZMAR listesine, diğer iller örnek marketlere gider', () => {
    expect(areaFor(at('İzmir', 'Konak'), fullCatalog)).toBe(IZMIR);
    for (const [, il, d] of provinces) if (il !== IZMIR) expect(areaFor(at(il, d[0]), fullCatalog)).toBe(fullCatalog.areas[0]);
  });

  it('gerçek veride ilin tamamına ve ilçeye hizmet verenleri birlikte bulur, kimse yoksa söyler', () => {
    const [a, b, c] = fullCatalog.markets;
    const full = { ...fullCatalog, isSample: false, areas: ['İstanbul', 'Kadıköy, İstanbul', 'Çankaya, Ankara'], products: {},
      markets: [{ ...a, areas: ['İstanbul'], delivery: [] }, { ...b, areas: ['Kadıköy, İstanbul'], delivery: [] }, { ...c, areas: ['Çankaya, Ankara'], delivery: [] }] };
    const seen = (il: string, ilce: string) => {
      const area = areaFor(at(il, ilce), full);
      return area && areaView(full, area).catalog.markets.map((m) => m.id);
    };
    expect(seen('İstanbul', 'Kadıköy')).toEqual([a.id, b.id]);
    expect(seen('İstanbul', 'Beşiktaş')).toEqual([a.id]);
    expect(seen('Ankara', 'Mamak')).toBeNull();
    expect(serves(['Kadıköy, İstanbul'], 'İstanbul')).toBe(false);
  });

  it('bozuk adresi atar, eski İzmir kaydını korur', () => {
    expect(restoreAddress({ il: 'Yok' })).toBeNull();
    expect(restoreAddress({ il: 'Ankara', ilce: 'Kadıköy', mahalle: 'x' })).toEqual(at('Ankara', ''));
    const old = restoreState({ area: IZMIR }, fullCatalog, recipes);
    expect([old.area, old.address && placeText(old.address)]).toEqual([IZMIR, 'İzmir']);
    expect(restoreState({ area: 'Örnek Bölge 2' }, fullCatalog, recipes).area).toBeNull();
  });

  it('sokak ve kapı no olmadan adres tamam sayılmaz', () => {
    const a = { ...at('İstanbul', 'Kadıköy', 'Caferağa'), sokak: 'Moda Caddesi', kapi: '12' };
    expect([isComplete(a), isComplete({ ...a, sokak: ' ' }), isComplete({ ...a, kapi: '' }), isComplete({ ...a, mahalle: '' })]).toEqual([true, false, false, false]);
    expect(shortAddress(a)).toBe('Moda Caddesi No: 12');
    expect(fullAddress({ ...a, kat: '3', daire: '7', tarif: 'Fırının üstü' })).toBe('Caferağa Mah., Moda Caddesi No: 12, Kat: 3, Daire: 7, Kadıköy/İstanbul\nTarif: Fırının üstü');
    expect(restoreAddress({ ...a, tarif: 'x'.repeat(900) })!.tarif).toHaveLength(200);
  });

  it('adres hesaba gitmez, hesaptan gelen kayıt adresi değiştirmez', () => {
    const mine = restoreState({ ...initialState(), address: { ...at('İzmir', 'Konak', 'Alsancak'), sokak: 'Gizli Sokak', kapi: '5' } }, fullCatalog, recipes);
    expect(JSON.stringify(syncedPart(mine))).not.toMatch(/Konak|Alsancak|Gizli|"area"|"address"/);
    const next = withAccountData(mine, { ...initialState(), address: at('Ankara', 'Mamak') }, fullCatalog, recipes);
    expect([next.address, next.area]).toEqual([mine.address, IZMIR]);
  });
});
