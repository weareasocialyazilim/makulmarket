import { initialState, restoreState, type AppState } from '../makul/state';
import type { Catalog, Recipe } from '../makul/types';

/**
 * Hesaba giden alanlar tek tek yazılır: yeni bir alan kendiliğinden sunucuya gitmesin.
 * Alerjen seçimi sağlık verisidir, bu listeye eklenmez. Adres de cihazda kalır.
 */
const FIELDS = ['servings', 'meals', 'plan', 'extra', 'atHome', 'delivery', 'picked', 'choice', 'ticked', 'ordered', 'history'] as const;
export type SyncedState = Pick<AppState, (typeof FIELDS)[number]>;

export const syncedPart = (s: AppState): SyncedState => ({
  ...(Object.fromEntries(FIELDS.map((k) => [k, s[k]])) as unknown as SyncedState),
  plan: { ...s.plan, log: null },
});

/** Hesaptaki kaydı bu cihaza yazar; adres, alerjenler ve yarım kalan arama cihazdaki gibi kalır */
export function withAccountData(local: AppState, raw: unknown, catalog: Catalog, recipes: Record<string, Recipe>): AppState {
  return { ...local, ...syncedPart(restoreState(raw, catalog, recipes)) };
}

const sorted = (x: unknown): unknown =>
  Array.isArray(x)
    ? x.map(sorted)
    : x && typeof x === 'object'
      ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, sorted(v)]))
      : x;

/** Karşılaştırma için: veritabanı alanların sırasını değiştirir */
export const fingerprint = (s: SyncedState) => JSON.stringify(sorted(s));

/** Kullanıcının kaybedeceği bir şey var mı? */
export function isUntouched(s: SyncedState): boolean {
  const base = initialState();
  return !s.meals.length && !Object.keys(s.extra).length && !s.history.length && fingerprint({ ...s, ...pickPlan(s) }) === fingerprint({ ...s, ...pickPlan(base) });
}
const pickPlan = (s: { plan: AppState['plan']; atHome: string[] }) => ({ plan: { ...s.plan, log: null }, atHome: s.atHome });

/** Bu cihazın hesapla en son eşitlendiği hâl */
export interface Link {
  user: string;
  rev: number;
  data: string;
}

export type SyncStep = 'nothing' | 'link' | 'pull' | 'push' | 'ask';

/** Ne yapılacağına karar verir. İki taraf da değiştiyse hiçbirini kendiliğinden silmez, kullanıcıya sorar */
export function nextStep(user: string, link: Link | null, local: SyncedState, remote: { rev: number; data: SyncedState } | null): SyncStep {
  if (!remote) return 'push';
  const mine = fingerprint(local);
  const same = mine === fingerprint(remote.data);
  if (link?.user === user) {
    const changed = mine !== link.data;
    if (remote.rev === link.rev) return changed ? 'push' : 'nothing';
    return same ? 'link' : changed ? 'ask' : 'pull';
  }
  if (same) return 'link';
  if (isUntouched(local)) return 'pull';
  if (isUntouched(remote.data)) return 'push';
  return 'ask';
}
