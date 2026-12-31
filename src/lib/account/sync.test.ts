import { describe, expect, it } from 'vitest';
import { catalog, recipes } from '../makul';
import { initialState, type AppState } from '../makul/state';
import { fingerprint, isUntouched, nextStep, syncedPart, withAccountData } from './sync';

const state = (change: Partial<AppState> = {}) => ({ ...initialState(), ...change });
const part = (change: Partial<AppState> = {}) => syncedPart(state(change));
const milk = part({ extra: { sut: 2 } });
const tea = part({ extra: { cay: 1 } });
const empty = part();

describe('hesap eşitleme', () => {
  it('alerjenleri ve aramayı hesaba göndermez', () => {
    const sent = JSON.stringify(syncedPart(state({ allergens: ['sut'], query: 'gizli arama' })));
    expect(sent).not.toContain('allergens');
    expect(sent).not.toContain('gizli');
  });
  it('hesaptaki kayıt gelince cihazdaki alerjenler kalır, uydurma alan alınmaz', () => {
    const next = withAccountData(state({ allergens: ['gluten'] }), { extra: { sut: 3, yokboyle: 1 }, allergens: ['sut'] }, catalog, recipes);
    expect(next.allergens).toEqual(['gluten']);
    expect(next.extra).toEqual({ sut: 3 });
  });
  it('alan sırası farkı değişiklik sayılmaz', () => {
    expect(fingerprint(part({ extra: { sut: 1, cay: 2 } }))).toBe(fingerprint(part({ extra: { cay: 2, sut: 1 } })));
  });
  it('dokunulmamış cihazı tanır', () => {
    expect(isUntouched(empty)).toBe(true);
    expect(isUntouched(milk)).toBe(false);
    expect(isUntouched(part({ plan: { ...initialState().plan, budget: 900 } }))).toBe(false);
  });
  it('ilk girişte', () => {
    expect(nextStep('u', null, milk, null)).toBe('push');
    expect(nextStep('u', null, empty, { rev: 3, data: milk })).toBe('pull');
    expect(nextStep('u', null, milk, { rev: 3, data: empty })).toBe('push');
    expect(nextStep('u', null, milk, { rev: 3, data: milk })).toBe('link');
    expect(nextStep('u', null, milk, { rev: 3, data: tea })).toBe('ask');
  });
  it('başka birinin hesabına geçince sormadan karıştırmaz', () => {
    expect(nextStep('u2', { user: 'u1', rev: 3, data: fingerprint(milk) }, milk, { rev: 3, data: tea })).toBe('ask');
  });
  it('eşitlenmiş cihazda', () => {
    const link = { user: 'u', rev: 3, data: fingerprint(milk) };
    expect(nextStep('u', link, milk, { rev: 3, data: milk })).toBe('nothing');
    expect(nextStep('u', link, tea, { rev: 3, data: milk })).toBe('push');
    expect(nextStep('u', link, milk, { rev: 4, data: tea })).toBe('pull');
    expect(nextStep('u', link, tea, { rev: 4, data: tea })).toBe('link');
    expect(nextStep('u', link, tea, { rev: 4, data: empty })).toBe('ask');
  });
});
