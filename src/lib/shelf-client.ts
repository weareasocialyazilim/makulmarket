import { IZMAR_ID, IZMIR, izmirData, setIzmir, type CategoryId, type Product } from './makul';
import { MAX_IDS, type ShelfSort } from './makul/shelf';

export interface ShelfPage {
  /** Fiyatların market sırası */
  markets: string[];
  total: number;
  products: Product[];
}

async function get(params: Record<string, string>, signal?: AbortSignal): Promise<ShelfPage> {
  const r = await fetch(`/api/products?${new URLSearchParams(params)}`, { signal });
  if (!r.ok) throw new Error(`products ${r.status}`);
  return r.json();
}

/** İZMAR ve hal listesi. Bir kez alınır; alınamazsa yeniden denenebilir */
let izmirFile: Promise<void> | null = null;
export function loadIzmir(): Promise<void> {
  izmirFile ??= fetch('/api/izmir', { signal: AbortSignal.timeout(20_000) })
    .then((r) => {
      if (!r.ok) throw new Error(`izmir ${r.status}`);
      return r.json();
    })
    .then(setIzmir)
    .catch((e) => {
      izmirFile = null;
      throw e;
    });
  return izmirFile;
}

export async function searchShelf(
  q: { text: string; category: CategoryId | 'hepsi'; sort: ShelfSort; area: string; page: number },
  signal?: AbortSignal,
): Promise<ShelfPage> {
  // İzmir'in bütün listesi zaten tarayıcıda
  const izmir = q.area === IZMIR ? izmirData() : null;
  if (izmir) return { markets: [IZMAR_ID], ...izmir.shelf.search({ ...q, category: q.category === 'hepsi' ? undefined : q.category }) };
  return get(
    { sort: q.sort, area: q.area, page: String(q.page), ...(q.text && { q: q.text }), ...(q.category !== 'hepsi' && { cat: q.category }) },
    signal,
  );
}

/** Bu markette olmayan ürünün orada satılan benzerleri */
export const fetchInstead = (id: string, market: string) => get({ instead: id, market }, AbortSignal.timeout(20_000));

export async function fetchByIds(ids: string[]): Promise<Pick<ShelfPage, 'markets' | 'products'>> {
  const parts: string[][] = [];
  for (let i = 0; i < ids.length; i += MAX_IDS) parts.push(ids.slice(i, i + MAX_IDS));
  // Yavaş bağlantı sepeti sonsuza dek bekletmesin
  const stop = new AbortController();
  const limit = setTimeout(() => stop.abort(), 20_000);
  const pages = await Promise.all(parts.map((p) => get({ ids: p.join() }, stop.signal))).finally(() => clearTimeout(limit));
  return { markets: pages[0].markets, products: pages.flatMap((p) => p.products) };
}
