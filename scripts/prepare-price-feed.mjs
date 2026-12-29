/*
 * Derlemeden önce çalışır ve src/generated/price-feed.json dosyasını yazar (git'e girmez, depo herkese açık).
 * Varsayılan: null, yani site örnek fiyatlarla çalışır.
 * MARKET_DATA_ENABLED=true ve PRICE_FEED_URL ya da PRICE_FEED_FILE tanımlıysa izinli fiyat dosyasını alır.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const { MARKET_DATA_ENABLED, PRICE_FEED_URL, PRICE_FEED_FILE, PRICE_FEED_TOKEN } = process.env;

async function load() {
  if (MARKET_DATA_ENABLED !== 'true' || !(PRICE_FEED_URL || PRICE_FEED_FILE)) return 'null';
  if (PRICE_FEED_FILE) return readFileSync(PRICE_FEED_FILE, 'utf8');
  if (!PRICE_FEED_URL.startsWith('https://')) throw new Error('PRICE_FEED_URL https olmalı');
  const r = await fetch(PRICE_FEED_URL, {
    headers: PRICE_FEED_TOKEN ? { Authorization: `Bearer ${PRICE_FEED_TOKEN}` } : {},
    signal: AbortSignal.timeout(30_000),
  });
  if (!r.ok) throw new Error(`Fiyat dosyası alınamadı: ${r.status}`);
  return r.text();
}

const feed = JSON.parse(await load());
mkdirSync('src/generated', { recursive: true });
writeFileSync('src/generated/price-feed.json', JSON.stringify(feed));
console.log(feed ? `Fiyat dosyası: ${feed.offers?.length ?? 0} teklif` : 'Fiyat dosyası yok, örnek veriler kullanılacak');
