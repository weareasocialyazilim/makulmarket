'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { catalog, clampServings, recipes, tl } from '@/lib/makul';
import { IZMAR_SOURCE, amountLabel, bought, izmarExample, izmarItems, izmarTotals, lineTotal, lineUsed, searchIzmar, usedUnit, type IzmarItem, type IzmarLine, type IzmarRow } from '@/lib/makul/izmar';
import { izmarDish, izmarStaples } from '@/lib/makul/izmar-recipes';
import { DishWarnings } from './DishActions';
import { PlusIcon } from './icons';
import { Money } from './Money';
import { keepSize } from './ProductRow';
import { Stepper } from './Stepper';

const FIRST = 20;
const nameOf = (id: string) => catalog.products[id].name.toLocaleLowerCase('tr');
const byName = Object.values(recipes).sort((a, b) => a.name.localeCompare(b.name, 'tr'));

export function IzmarView({ rows, updatedAt }: { rows: IzmarRow[]; updatedAt: string }) {
  const items = useMemo(() => izmarItems(rows), [rows]);
  const [lines, setLines] = useState<IzmarLine[]>(() => izmarExample(items));
  const staples = useMemo(() => izmarStaples(items), [items]);
  const [dish, setDish] = useState<{ id: string; servings: number } | null>(null);
  /** Örnekten ya da seçilen yemekten gelen ürünler: yemek değişince bunlar gider, elle eklenenler kalır */
  const [auto, setAuto] = useState(() => new Set(lines.map((l) => l.item.id)));
  const [find, setFind] = useState('');
  const [limit, setLimit] = useState(FIRST);
  const found = useMemo(() => searchIzmar(items, find), [items, find]);
  const totals = izmarTotals(lines);
  const date = new Date(`${updatedAt}T12:00:00Z`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });

  const missingOf = useMemo(() => new Map(byName.map((r) => [r.id, izmarDish(r, 4, staples).missing])), [staples]);
  const missing = dish ? missingOf.get(dish.id)! : [];
  const choose = (id: string, servings: number) => {
    const next = izmarDish(recipes[id], servings, staples).lines;
    const ids = new Set(next.map((l) => l.item.id));
    setLines((all) => [...next, ...all.filter((l) => !auto.has(l.item.id) && !ids.has(l.item.id))]);
    setAuto(ids);
    setDish({ id, servings });
  };
  // Yemek sayfasındaki bağlantı yemeği adreste taşır
  useEffect(() => {
    const slug = new URLSearchParams(location.search).get('yemek');
    const r = byName.find((x) => x.slug === slug);
    if (r) choose(r.id, 4);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
          <h1>{dish ? recipes[dish.id].name : 'İZMAR sepeti'}</h1>
          {lines.length > 0 && <p className="big"><Money value={totals.packs} /></p>}
          {lines.length > 0 && <p>{missing.length > 0 ? 'Bulunan ürünlerin paket tutarı' : 'Paketlerin tutarı'}. Kullanacağın miktarın karşılığı {tl(totals.used)}.</p>}
          {missing.length > 0 && (
            <p className="gapnote" role="status">
              <b>{lines.length > 0 ? 'Bu toplam eksik.' : 'Bu yemeğin fiyatı hesaplanamıyor.'}</b> İZMAR listesinde olmayan {missing.length} malzeme{lines.length > 0 && ' eklenmedi'}: {missing.map(nameOf).join(', ')}.
            </p>
          )}
          <label className="area">
            Yemek
            <span>
              <select value={dish?.id ?? ''} onChange={(e) => choose(e.target.value, dish?.servings ?? 4)}>
                <option value="" disabled>Yemek seç</option>
                <optgroup label="Bütün malzemeleri listede olanlar">
                  {byName.filter((r) => !missingOf.get(r.id)!.length).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </optgroup>
                <optgroup label="Eksik malzemesi olanlar">
                  {byName.filter((r) => missingOf.get(r.id)!.length).map((r) => <option key={r.id} value={r.id}>{r.name} ({missingOf.get(r.id)!.length} eksik)</option>)}
                </optgroup>
              </select>
            </span>
          </label>
          {dish && (
            <div className="row">
              <Stepper label="Kişi sayısını" value={`${dish.servings} kişi`} onChange={(d) => choose(dish.id, clampServings(dish.servings + d))} />
              <Link className="t" href={`/yemek/${recipes[dish.id].slug}`}>Tarifi gör</Link>
            </div>
          )}
          {dish && <DishWarnings ids={[dish.id]} />}
        </div>
      </div>
      <div className="w page">
        <p className="algnote">
          <b>Deneme sayfası.</b> Fiyatlar İZMAR’ın {date} tarihinde güncellenen açık listesinden. Bugünkü fiyat ve stok farklı olabilir, almadan önce mağazaya sor. Teslimat ücreti ve alerjen bilgisi listede yok, alerjin varsa etikete bak. Sitedeki öteki marketler örnek olduğu için burada onlarla karşılaştırma yok.
        </p>
        <section>
          <h2>Sepet</h2>
          {dish && lines.length > 0 && <p className="sub">Miktarı en ucuza getiren paketleri seçtik. Evde olanı eksiye basarak çıkar.</p>}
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
