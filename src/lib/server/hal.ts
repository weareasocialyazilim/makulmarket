import saved from '@/content/hal.json';
import { parseHal, type HalFile, type HalRow } from '@/lib/makul/hal';

const API = 'https://openapi.izmir.bel.tr/api/ibb/halfiyatlari/sebzemeyve/';
const bundled: HalFile = { date: saved.date, items: saved.items as HalRow[] };

/** Bülten yoksa null. Servis ara sıra bağlantıyı kesiyor, bu yüzden bir kez daha dener */
async function bulletin(day: string, again = true): Promise<HalFile | null> {
  try {
    const r = await fetch(API + day, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; price-list-reader)' }, signal: AbortSignal.timeout(9_000) });
    if (r.status === 204) return null;
    if (!r.ok) throw new Error(`hal ${day}: ${r.status}`);
    return parseHal(await r.json());
  } catch (e) {
    if (!again) throw e;
    await new Promise((done) => setTimeout(done, 3_000));
    return bulletin(day, false);
  }
}

/** Son bülten. Pazar ve tatillerde bülten çıkmıyor, bir hafta geriye bakar. Alamazsa loadIzmar gibi davranır */
export async function loadHal(): Promise<HalFile> {
  try {
    for (let back = 0; back < 7; back++) {
      const day = new Date(Date.now() - back * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' });
      const file = await bulletin(day);
      if (!file) continue;
      console.log(`Hal bülteni: ${file.date}, ${file.items.length} ürün`);
      return file;
    }
    throw new Error('son bir haftada bülten yok');
  } catch (e) {
    console.warn('Hal bülteni alınamadı:', (e as Error).message, (e as Error).cause ?? '');
    if (process.env.NEXT_PHASE === 'phase-production-build') return bundled;
    throw e;
  }
}
