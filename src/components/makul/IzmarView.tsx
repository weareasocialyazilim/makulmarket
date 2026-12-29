'use client';

import { useMemo, useState } from 'react';
import { tl } from '@/lib/makul';
import { IZMAR_SOURCE, amountLabel, bought, izmarExample, izmarItems, izmarTotals, lineTotal, lineUsed, searchIzmar, usedUnit, type IzmarItem, type IzmarLine, type IzmarRow } from '@/lib/makul/izmar';
import { PlusIcon } from './icons';
import { Money } from './Money';
import { keepSize } from './ProductRow';
import { Stepper } from './Stepper';

const FIRST = 20;

export function IzmarView({ rows, updatedAt }: { rows: IzmarRow[]; updatedAt: string }) {
  const items = useMemo(() => izmarItems(rows), [rows]);
  const [lines, setLines] = useState<IzmarLine[]>(() => izmarExample(items));
  const [find, setFind] = useState('');
  const [limit, setLimit] = useState(FIRST);
  const found = useMemo(() => searchIzmar(items, find), [items, find]);
  const totals = izmarTotals(lines);
  const date = new Date(`${updatedAt}T12:00:00Z`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });

  const change = (item: IzmarItem, delta: 1 | -1) =>
    setLines((all) => {
      const has = all.some((l) => l.item.id === item.id);
      if (!has) return delta > 0 ? [...all, { item, count: 1, used: null }] : all;
      return all.map((l) => (l.item.id === item.id ? { ...l, count: Math.min(99, l.count + delta) } : l)).filter((l) => l.count > 0);
    });
  const use = (id: number, text: string) => {
    const n = Number(text);
    setLines((all) => all.map((l) => (l.item.id === id ? { ...l, used: text === '' || !(n >= 0) ? null : n } : l)));
  };

  return (
    <>
      <div className="zone">
        <div className="w">
          <h1>İZMAR sepeti</h1>
          <p className="big"><Money value={totals.packs} /></p>
          <p>Paketlerin tutarı. Kullanacağın miktarın karşılığı {tl(totals.used)}.</p>
        </div>
      </div>
      <div className="w page">
        <p className="algnote">
          <b>Deneme sayfası.</b> Fiyatlar İZMAR’ın {date} tarihinde güncellenen açık listesinden. Bugünkü fiyat ve stok farklı olabilir, almadan önce mağazaya sor. Teslimat ücreti ve alerjen bilgisi listede yok, alerjin varsa etikete bak. Sitedeki öteki marketler örnek olduğu için burada onlarla karşılaştırma yok.
        </p>
        <section>
          <h2>Sepet</h2>
          {lines.length === 0 && <p className="sub">Sepet boş. Aşağıdan ürün ara.</p>}
          <ul className="prods">
            {lines.map((l) => {
              const unit = usedUnit(l.item);
              return (
                <li key={l.item.id}>
                  <div className="nm">
                    {keepSize(l.item.name)}
                    {unit && (
                      <label className="use">
                        Kullanacağın
                        <input type="number" inputMode="numeric" min={0} max={bought(l)} value={l.used ?? ''} placeholder={String(bought(l))} onChange={(e) => use(l.item.id, e.target.value)} aria-label={`${l.item.name}, kullanacağın miktar (${unit})`} />
                        {unit}
                      </label>
                    )}
                    {l.used != null && l.used > bought(l) && <small>Aldığından fazla, {bought(l).toLocaleString('tr-TR')} {unit} sayıldı</small>}
                    <small>Kullanılan {tl(lineUsed(l))}</small>
                  </div>
                  <span className="pr"><Money value={lineTotal(l)} /></span>
                  <Stepper label={l.item.name} value={amountLabel(l)} onChange={(d) => change(l.item, d)} />
                </li>
              );
            })}
          </ul>
        </section>
        <section>
          <h2>Ürün ekle</h2>
          <input className="sr line" type="search" value={find} onChange={(e) => { setFind(e.target.value); setLimit(FIRST); }} placeholder="İZMAR’da ara: pirinç, süt" aria-label="İZMAR’da ürün ara" autoComplete="off" maxLength={80} />
          <p className="sub" role="status">{find.trim() ? (found.length ? `${found.length} ürün` : 'Bu listede bulunamadı. Daha kısa yaz.') : `Listede ${items.length.toLocaleString('tr-TR')} ürün var.`}</p>
          <ul className="prods">
            {found.slice(0, limit).map((x) => {
              const line = lines.find((l) => l.item.id === x.id);
              return (
                <li key={x.id}>
                  <div className="nm">{keepSize(x.name)}{x.weighed && <small>Kilosu</small>}</div>
                  <span className="pr"><Money value={x.price} /></span>
                  {line ? <Stepper label={x.name} value={amountLabel(line)} onChange={(d) => change(x, d)} /> : <button type="button" className="ib" onClick={() => change(x, 1)} aria-label={`${x.name} ekle`}><PlusIcon /></button>}
                </li>
              );
            })}
          </ul>
          {found.length > limit && <button type="button" className="o" onClick={() => setLimit(limit + FIRST)}>Daha fazla göster</button>}
        </section>
        <p className="sub credit">
          Kaynak: <a href={IZMAR_SOURCE.page} target="_blank" rel="noopener noreferrer">İzmir Büyükşehir Belediyesi Açık Veri Portalı, İZMAR Ürünler ve Fiyat Bilgileri</a>. Lisans: <a href={IZMAR_SOURCE.licence} target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Adlardaki fazla boşluklar düzeltildi. Bu sayfa belediyenin ya da İZMAR’ın resmî sayfası değildir.
        </p>
      </div>
    </>
  );
}
