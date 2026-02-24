type CachedSearchPayload = {
  results: unknown[];
  cachedAt: number;
};

type CacheEntry = {
  expiresAt: number;
  payload: CachedSearchPayload;
};

const DEFAULT_TTL_SECONDS = 15 * 60;
const cacheTtlSeconds = Number(process.env.SEARCH_CACHE_TTL_SECONDS) > 0
  ? Number(process.env.SEARCH_CACHE_TTL_SECONDS)
  : DEFAULT_TTL_SECONDS;

const getStore = () => {
  const g = globalThis as unknown as { __makulSearchCache?: Map<string, CacheEntry> };
  if (!g.__makulSearchCache) g.__makulSearchCache = new Map<string, CacheEntry>();
  return g.__makulSearchCache;
};

const normalizeKey = (query: string) => `v1:${query.trim().toLocaleLowerCase('tr-TR')}`;

export const getSearchCache = (query: string): CachedSearchPayload | null => {
  const key = normalizeKey(query);
  const store = getStore();
  const found = store.get(key);
  if (!found) return null;
  if (found.expiresAt <= Date.now()) {
    store.delete(key);
    return null;
  }
  return found.payload;
};

export const setSearchCache = (query: string, results: unknown[]) => {
  const key = normalizeKey(query);
  const store = getStore();
  const payload: CachedSearchPayload = { results, cachedAt: Date.now() };
  store.set(key, {
    payload,
    expiresAt: Date.now() + (cacheTtlSeconds * 1000),
  });
  return payload;
};

