// İzmir Açık Veri Portalı'ndan elle indirilen İZMAR listesini (CSV) sitenin okuduğu dosyaya çevirir.
// Kullanım: node scripts/izmar-list.mjs liste.csv 2026-12-28
import { readFileSync, writeFileSync } from 'node:fs';

const [file, updatedAt] = process.argv.slice(2);
if (!file || !/^\d{4}-\d{2}-\d{2}$/.test(updatedAt ?? '')) throw new Error('Kullanım: node scripts/izmar-list.mjs liste.csv YYYY-AA-GG');

function cells(line) {
  const out = [''];
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (quoted && line[i + 1] === '"') out[out.length - 1] += line[++i];
      else quoted = !quoted;
    } else if (c === ',' && !quoted) out.push('');
    else out[out.length - 1] += c;
  }
  return out;
}

const [head, ...rows] = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map(cells);
const at = (name) => {
  const i = head.indexOf(name);
  if (i < 0) throw new Error(`"${name}" sütunu yok, dosyanın biçimi değişmiş`);
  return i;
};
const [title, unit, price] = [at('Stok Adı'), at('BR'), at('Fiyat')];
const seen = new Set();
const items = [];
for (const r of rows) {
  const name = r[title].replace(/\s+/g, ' ').trim();
  const tl = Math.round(Number(r[price]) * 100) / 100;
  if (!name || !(tl > 0)) continue;
  // [ad, fiyat, tartıyla mı]
  const item = [name, tl, ...(r[unit].trim().toLowerCase() === 'kg' ? [1] : [])];
  const key = JSON.stringify(item);
  if (!seen.has(key)) items.push(item);
  seen.add(key);
}
if (items.length < 100) throw new Error('Listede çok az ürün var, dosyayı kontrol et');
writeFileSync(new URL('../src/content/izmar.json', import.meta.url), `{"updatedAt":"${updatedAt}","items":[\n${items.map((x) => JSON.stringify(x)).join(',\n')}\n]}\n`);
console.log(`${rows.length} satırdan ${items.length} ürün yazıldı`);
