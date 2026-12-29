import saved from '@/content/izmar.json';
import type { IzmarRow } from '@/lib/makul/izmar';
import { parseIzmarCsv, parseIzmarDate, type IzmarFile } from '@/lib/makul/izmar-csv';

const RESOURCE = 'd243f67a-73bb-4915-a6a4-355c294fc38d';
const PORTAL = 'https://acikveri.bizizmir.com';
/** Portalın robots.txt dosyası iki istek arasında 10 saniye istiyor ve /api/ yolunu kapatıyor */
const CRAWL_DELAY = 10_500;

const bundled: IzmarFile = { updatedAt: saved.updatedAt, items: saved.items as IzmarRow[] };

const pause = () => new Promise((done) => setTimeout(done, CRAWL_DELAY));

/** Portal ara sıra bağlantıyı kesiyor, bu yüzden bir kez daha dener */
async function get(path: string, again = true): Promise<string> {
  try {
    const r = await fetch(PORTAL + path, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; price-list-reader)' }, signal: AbortSignal.timeout(9_000) });
    if (!r.ok) throw new Error(`${path}: ${r.status}`);
    return await r.text();
  } catch (e) {
    if (!again) throw e;
    await pause();
    return get(path, false);
  }
}

/**
 * Portaldaki tarih değiştiyse yeni listeyi alır. Alamazsa: derlemede repodaki liste kullanılır,
 * çalışırken hata verir ve Next son sağlam sayfayı eski tarihiyle göstermeye devam eder.
 */
export async function loadIzmar(): Promise<IzmarFile> {
  try {
    const updatedAt = parseIzmarDate(await get(`/dataset/izmar-urunler-ve-fiyat-bilgileri/resource/${RESOURCE}`));
    if (updatedAt <= bundled.updatedAt) {
      console.log(`İZMAR listesi güncel: ${updatedAt}`);
      return bundled;
    }
    await pause();
    const items = parseIzmarCsv(await get(`/datastore/dump/${RESOURCE}?bom=True`));
    console.log(`İZMAR listesi yenilendi: ${updatedAt}, ${items.length} ürün`);
    return { updatedAt, items };
  } catch (e) {
    console.warn('İZMAR listesi alınamadı:', (e as Error).message, (e as Error).cause ?? '');
    if (process.env.NEXT_PHASE === 'phase-production-build') return bundled;
    throw e;
  }
}
