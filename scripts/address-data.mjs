/**
 * Adres listesi: il ve ilçeler siteyle, mahalleler il seçilince iner.
 * Kaynak: @virastack/address (MIT), PTT posta kodu listesi. Yenilemek için paketi `npm pack` ile indirip açın:
 *   node scripts/address-data.mjs <açılan paket klasörü>
 * Paketin kodu çalıştırılmaz, yalnızca metni okunur.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const from = process.argv[2];
if (!from) throw new Error('Paket klasörünü yazın');

/** "B.HAYRETTİN PAŞA" → "B.Hayrettin Paşa" */
const title = (s) =>
  s.toLocaleLowerCase('tr').replace(/(^|[^\p{L}'’])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('tr')).replace(/ Ve /g, ' ve ');
/** "AKSARAY MAH." → "Aksaray", "HAMZA / YEMENİ KÖYÜ" → "Hamza, Yemeni Köyü" */
const place = (s) => title(s.replace(/\s+MAH\.?$/, '').split('/').map((x) => x.trim()).filter(Boolean).join(', '));
const sort = (list) => [...new Set(list)].sort((a, b) => a.localeCompare(b, 'tr'));

const provinces = [];
let count = 0;
mkdirSync('public/adres', { recursive: true });
for (let code = 1; code <= 81; code++) {
  const text = readFileSync(join(from, 'data/provinces', `${code}.mjs`), 'utf8');
  const [, name] = text.match(/^\/\/ (.+?) — /);
  const payload = JSON.parse(text.match(/export default (".*");?\s*$/s)[1]);
  const districts = {};
  for (const line of payload.split('\n')) {
    const cut = line.indexOf(';');
    districts[title(line.slice(0, cut))] = sort(line.slice(cut + 1).split('|').filter(Boolean).map((x) => place(x.slice(0, x.lastIndexOf(':')))));
  }
  count += Object.values(districts).flat().length;
  provinces.push([code, title(name), sort(Object.keys(districts))]);
  writeFileSync(`public/adres/${code}.json`, JSON.stringify(districts));
}
const total = provinces.reduce((t, p) => t + p[2].length, 0);
if (total !== 973) throw new Error(`973 ilçe bekleniyordu, ${total} bulundu`);
provinces.sort((a, b) => a[1].localeCompare(b[1], 'tr'));
writeFileSync('src/content/iller.json', `[\n${provinces.map((p) => JSON.stringify(p)).join(',\n')}\n]\n`);
writeFileSync('public/adres/LICENSE.txt', `İl, ilçe ve mahalle adları @virastack/address paketinden (veri kaynağı: PTT) alınıp düzenlendi.\n\n${readFileSync(join(from, 'LICENSE'), 'utf8')}`);
console.log(`81 il, ${total} ilçe, ${count} mahalle ve köy`);
