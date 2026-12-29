// Portaldan elle indirilen İZMAR listesini (CSV) repodaki yedek dosyaya çevirir.
// Kullanım (Node 22.18 ya da üstü): node scripts/izmar-list.mjs liste.csv 2026-12-28
import { readFileSync, writeFileSync } from 'node:fs';
import { parseIzmarCsv } from '../src/lib/makul/izmar-csv.ts';

const [file, updatedAt] = process.argv.slice(2);
if (!file || !/^\d{4}-\d{2}-\d{2}$/.test(updatedAt ?? '')) throw new Error('Kullanım: node scripts/izmar-list.mjs liste.csv YYYY-AA-GG');
const items = parseIzmarCsv(readFileSync(file, 'utf8'));
writeFileSync(new URL('../src/content/izmar.json', import.meta.url), `{"updatedAt":"${updatedAt}","items":[\n${items.map((x) => JSON.stringify(x)).join(',\n')}\n]}\n`);
console.log(`${items.length} ürün yazıldı`);
