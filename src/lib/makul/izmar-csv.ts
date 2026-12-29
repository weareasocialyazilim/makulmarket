import type { IzmarRow } from './izmar.ts';

export interface IzmarFile {
  /** Portalın gösterdiği son güncelleme günü, YYYY-AA-GG */
  updatedAt: string;
  items: IzmarRow[];
}

function cells(line: string): string[] {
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

/** Portalın CSV'sini okur. Biçim değiştiyse ya da liste yarımsa hata verir, eksik fiyat göstermeyiz */
export function parseIzmarCsv(csv: string): IzmarRow[] {
  const [head = [], ...rows] = csv.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map(cells);
  const at = (name: string) => {
    const i = head.indexOf(name);
    if (i < 0) throw new Error(`"${name}" sütunu yok, dosyanın biçimi değişmiş`);
    return i;
  };
  const [title, unit, price] = [at('Stok Adı'), at('BR'), at('Fiyat')];
  const seen = new Set<string>();
  const items: IzmarRow[] = [];
  for (const r of rows) {
    const name = (r[title] ?? '').replace(/\s+/g, ' ').trim();
    const tl = Math.round(Number(r[price]) * 100) / 100;
    if (!name || !(tl > 0)) continue;
    const item: IzmarRow = (r[unit] ?? '').trim().toLowerCase() === 'kg' ? [name, tl, 1] : [name, tl];
    const key = JSON.stringify(item);
    if (!seen.has(key)) items.push(item);
    seen.add(key);
  }
  if (items.length < 600) throw new Error(`Listede yalnızca ${items.length} ürün var`);
  return items;
}

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
/** Portal sayfasındaki "Son güncellenen Veri 28 Aralık, 2026" satırı */
export function parseIzmarDate(html: string): string {
  const m = /Son güncellenen Veri\s+(\d{1,2}) (\S+?),? (\d{4})/.exec(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '));
  const month = m ? MONTHS.indexOf(m[2]) + 1 : 0;
  if (!m || !month) throw new Error('Portal sayfasında güncelleme tarihi bulunamadı');
  return `${m[3]}-${String(month).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}
