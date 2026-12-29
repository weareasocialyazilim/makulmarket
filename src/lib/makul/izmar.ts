import { normalize } from './engine.ts';
import { parseSize, sizeLabel, type Size } from './matching.ts';

/*
 * İZMAR'ın belediyece yayımlanan açık fiyat listesi. Yalnızca /izmar deneme sayfasında kullanılır:
 * tek marketin gerçek mağaza fiyatı, örnek marketlerle aynı karşılaştırmaya girmez.
 */
export const IZMAR_SOURCE = {
  page: 'https://acikveri.bizizmir.com/dataset/izmar-urunler-ve-fiyat-bilgileri',
  licence: 'https://creativecommons.org/licenses/by/4.0/deed.tr',
};

/** Dosyadaki satır: ad, fiyat, tartıyla satılıyorsa 1 */
export type IzmarRow = [string, number, 1?];

export interface IzmarItem {
  id: number;
  name: string;
  /** Tartılı üründe kilosunun, ötekilerde paketin fiyatı */
  price: number;
  weighed: boolean;
  /** Bir adımda sepete giren miktar. Boyu adından okunamayan üründe null */
  size: Size | null;
  key: string;
}

const WEIGHED_STEP = 0.25;

export const izmarItems = (rows: IzmarRow[]): IzmarItem[] =>
  rows
    .map(([name, price, kg], id): IzmarItem => ({
      id, name, price, weighed: kg === 1,
      size: kg === 1 ? { amount: WEIGHED_STEP, unit: 'kg', pieces: 1 } : (parseSize(name)?.size ?? null),
      key: normalize(name),
    }))
    // Listede duran ama satılmayan ürünler
    .filter((x) => !x.key.includes('satisa kapali'));

/** Yazılan her sözcük, sırası fark etmeden adda geçmeli. Sözcük başındaki eşleşme önce gelir */
export function searchIzmar(items: IzmarItem[], text: string): IzmarItem[] {
  const words = normalize(text).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const starts = (x: IzmarItem) => words.every((w) => ` ${x.key}`.includes(` ${w}`));
  return items
    .filter((x) => words.every((w) => x.key.includes(w)))
    .sort((a, b) => Number(starts(b)) - Number(starts(a)) || a.price - b.price);
}

export interface IzmarLine {
  item: IzmarItem;
  count: number;
  /** Tarifte kullanılacak miktar, g ya da ml (adetli üründe adet). null: hepsi */
  used: number | null;
  /** Satırı getiren tarif malzemesi. Boşsa kullanıcı ekledi */
  from?: string;
}

const perStep = (x: IzmarItem) => (x.weighed ? x.price * WEIGHED_STEP : x.price);
/** Alınan miktar, `used` ile aynı birimde */
export const bought = ({ item: { size }, count }: Pick<IzmarLine, 'item' | 'count'>) =>
  size ? Math.round(size.amount * count * (size.unit === 'adet' ? 1 : 1000)) : 0;
export const usedUnit = (x: IzmarItem) => (!x.size ? null : x.size.unit === 'kg' ? 'g' : x.size.unit === 'L' ? 'ml' : 'adet');
export const amountLabel = ({ item, count }: IzmarLine) =>
  item.weighed ? sizeLabel({ amount: WEIGHED_STEP * count, unit: 'kg', pieces: 1 }) : `${count} paket`;

export const lineTotal = ({ item, count }: IzmarLine) => perStep(item) * count;
/** Kullanılan miktarın tutarı. Alınandan fazlası kullanılamaz */
export function lineUsed(l: IzmarLine): number {
  const all = bought(l);
  return l.used == null || !all ? lineTotal(l) : (lineTotal(l) * Math.min(l.used, all)) / all;
}
const kurus = (x: number) => Math.round((x + 1e-9) * 100) / 100;
export const izmarTotals = (lines: IzmarLine[]) => ({
  packs: kurus(lines.reduce((t, l) => t + lineTotal(l), 0)),
  used: kurus(lines.reduce((t, l) => t + lineUsed(l), 0)),
});

/** Sayfa açılınca sepette duran örnek: nohut, bulgur ve yoğurt */
export const IZMAR_EXAMPLE: [string, number][] = [['TAT NOHUT 1 KG', 400], ['TAT PİLAVLIK BULGUR 1 KG', 250], ['BADEMLİ KOOP. YOĞURT 500 G', 250]];
export const izmarExample = (items: IzmarItem[]): IzmarLine[] =>
  IZMAR_EXAMPLE.flatMap(([name, used]) => {
    const item = items.find((x) => x.name === name);
    return item ? [{ item, count: 1, used, from: 'örnek' }] : [];
  });
