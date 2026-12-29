/*
 * Derlemeden önce çalışır. src/generated altına iki dosya yazar (git'e girmez, depo herkese açık):
 *   price-feed.json  marketler ve temel ürünler, sayfayla birlikte iner
 *   shelf.json       bütün market ürünleri, yalnızca sunucuda okunur
 * İkisi de varsayılan olarak null'dur, yani site örnek verilerle çalışır.
 * MARKET_DATA_ENABLED=true ise MARKET_FEEDS içindeki her marketin izinli dosyasını alır:
 *   MARKET_FEEDS="x=https://.../x.json,y=/srv/y.json"   anahtarı varsa MARKET_FEED_TOKEN_X
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const { MARKET_DATA_ENABLED, MARKET_FEEDS = '' } = process.env;

async function load(id, from) {
  if (!from.includes('://')) return JSON.parse(readFileSync(from, 'utf8'));
  if (!from.startsWith('https://')) throw new Error('adres https olmalı');
  const token = process.env[`MARKET_FEED_TOKEN_${id.toUpperCase().replaceAll('-', '_')}`];
  const r = await fetch(from, { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`alınamadı: ${r.status}`);
  return r.json();
}

let catalog = null;
let shelf = null;
const entries = MARKET_DATA_ENABLED === 'true' ? MARKET_FEEDS.split(',').map((x) => x.trim()).filter(Boolean) : [];
if (entries.length) {
  const { buildCatalog } = await import('../src/lib/makul/price-feed.ts');
  const { sampleCatalog } = await import('../src/lib/makul/sample-catalog.ts');
  const files = await Promise.all(entries.map(async (entry) => {
    const at = entry.indexOf('=');
    const id = entry.slice(0, at);
    try {
      return { id, raw: await load(id, entry.slice(at + 1)) };
    } catch (e) {
      console.error(`${id} dosyası okunamadı: ${e.message}`);
      return { id, raw: null };
    }
  }));
  const built = buildCatalog(files, sampleCatalog);
  ({ catalog, shelf } = built);
  console.log('Fiyat dosyaları:', JSON.stringify(built.report));
}
mkdirSync('src/generated', { recursive: true });
writeFileSync('src/generated/price-feed.json', JSON.stringify(catalog));
writeFileSync('src/generated/shelf.json', JSON.stringify(shelf));
if (!catalog) console.log('Fiyat dosyası yok, örnek veriler kullanılacak');
