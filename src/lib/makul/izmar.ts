import { normalize } from './engine.ts';
import { parseSize, type Size } from './matching.ts';

/*
 * İZMAR'ın belediyece yayımlanan açık fiyat listesi. İzmir seçilince site bu listeyle çalışır (izmir.ts):
 * tek marketin gerçek mağaza fiyatı, örnek marketlerle aynı ekrana girmez.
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

export const WEIGHED_STEP = 0.25;

export const izmarItems = (rows: IzmarRow[]): IzmarItem[] =>
  rows
    .map(([name, price, kg], id): IzmarItem => ({
      id, name, price, weighed: kg === 1,
      size: kg === 1 ? { amount: WEIGHED_STEP, unit: 'kg', pieces: 1 } : (parseSize(name)?.size ?? null),
      key: normalize(name),
    }))
    // Listede duran ama satılmayan ürünler
    .filter((x) => !x.key.includes('satisa kapali'));
