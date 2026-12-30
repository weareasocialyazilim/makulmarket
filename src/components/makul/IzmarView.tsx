'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { catalog, clampServings, formatAmount, recipes, tl } from '@/lib/makul';
import { HAL_SOURCE, halPart, halPrices, type HalFile } from '@/lib/makul/hal';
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

const dayOf = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });

export function IzmarView({ rows, updatedAt, hal }: { rows: IzmarRow[]; updatedAt: string; hal: HalFile }) {
  const items = useMemo(() => izmarItems(rows), [rows]);
  const [lines, setLines] = useState<IzmarLine[]>(() => izmarExample(items));
  const staples = useMemo(() => izmarStaples(items), [items]);
  const [dish, setDish] = useState<{ id: string; servings: number } | null>(null);
  /** Bu yemekten çıkarılan malzemeler: kişi sayısı değişince geri gelmesin */
  const [skip, setSkip] = useState<string[]>([]);
  const [find, setFind] = useState('');
  const [limit, setLimit] = useState(FIRST);
  const found = useMemo(() => searchIzmar(items, find), [items, find]);
  const totals = izmarTotals(lines);
  const date = dayOf(updatedAt);

  /** İZMAR'da olmayan malzemeler: hal fiyatı olanlar ve hiç bulunmayanlar */
  const prices = useMemo(() => halPrices(hal.items), [hal]);
  const partOf = useMemo(() => new Map(byName.map((r) => [r.id, halPart(r, 4, izmarDish(r, 4, staples).missing, prices)])), [staples, prices]);
  const veg = dish ? halPart(recipes[dish.id], dish.servings, partOf.get(dish.id)!.rows.map((x) => x.id), prices) : null;
  const missing = dish ? partOf.get(dish.id)!.missing : [];
  const group = (keep: (veg: number, missing: number) => boolean) => byName.filter((r) => keep(partOf.get(r.id)!.rows.length, partOf.get(r.id)!.missing.length));
  const choose = (id: string, servings: number) => {
    const out = id === dish?.id ? skip : [];
    const next = izmarDish(recipes[id], servings, staples).lines.filter((l) => !out.includes(l.from!));
    const ids = new Set(next.map((l) => l.item.id));
    // Yemek değişince elle eklenenler kalır
    setLines((all) => [...next, ...all.filter((l) => !l.from && !ids.has(l.item.id))]);
    setSkip(out);
    setDish({ id, servings });
  };
  // Yemek sayfasındaki bağlantı yemeği adreste taşır
  useEffect(() => {
    const slug = new URLSearchParams(location.search).get('yemek');
    const r = byName.find((x) => x.slug === slug);
    if (r) choose(r.id, clampServings(Number(new URLSearchParams(location.search).get('kisi')) || 4));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const change = (item: IzmarItem, delta: 1 | -1) => {
    const line = lines.find((l) => l.item.id === item.id);
    if (dish && line?.from && line.count + delta <= 0) setSkip([...skip, line.from]);
    // Çıkardığı malzemenin yerine bir ürün seçtiyse o ürün malzemenin yerini tutar
    const back = line ? undefined : skip.find((id) => staples[id]?.some((x) => x.id === item.id));
    if (back) setSkip(skip.filter((x) => x !== back));
    setLines((all) => {
      const has = all.some((l) => l.item.id === item.id);
      if (!has) return delta > 0 ? [...all, { item, count: 1, used: null, from: back }] : all;
      return all.map((l) => (l.item.id === item.id ? { ...l, count: Math.min(99, l.count + delta) } : l)).filter((l) => l.count > 0);
    });
  };
  const use = (id: number, text: string) => {
    const n = Number(text);
    setLines((all) => all.map((l) => (l.item.id === id ? { ...l, used: text === '' || !(n >= 0) ? null : n } : l)));
  };

  return (
    <>
      <div className="zone">
        <div className="w">
          <p className="kind"><b>Gerçek fiyat</b><span>İZMAR listesi, {date}</span></p>
          <h1>{dish ? recipes[dish.id].name : 'İZMAR’da kaça geliyor?'}</h1>
          {lines.length > 0 && <p className="big"><Money value={totals.packs} /></p>}
          {lines.length > 0 && (
            <>
              <p>{missing.length || veg?.rows.length ? 'İZMAR’da bulunan paketleri alırsan' : 'Paketleri alırsan'}</p>
              <dl className="sums">
                <div><dt>{dish ? 'Yemeğe giren kısmı' : 'Kullanacağın kısmı'}</dt><dd>{tl(totals.used)}</dd></div>
                {dish && lines.every((l) => l.from) && <div><dt>Kişi başı</dt><dd>{tl(totals.used / dish.servings)}</dd></div>}
              </dl>
            </>
          )}
          {missing.length > 0 && (
            <p className="gapnote" role="status">
              <b>{lines.length > 0 ? 'Bu toplam eksik.' : 'Bu yemeğin fiyatı hesaplanamıyor.'}</b> Fiyatını bulamadığımız {missing.length} malzeme: {missing.map(nameOf).join(', ')}.
            </p>
          )}
          {veg && veg.rows.length > 0 && (
            <p className="gapnote" role="status">
              <b>{lines.length > 0 ? 'Sebzeler bu tutarda yok.' : 'İZMAR listesinde bu yemeğin malzemesi yok.'}</b> Hal fiyatıyla yaklaşık {tl(veg.total)}, kişi başı {tl(veg.total / dish!.servings)}: {veg.rows.map((x) => nameOf(x.id)).join(', ')}. Hal fiyatı toptandır, markette genelde daha pahalıdır.
            </p>
          )}
          <label className="area">
            Yemek
            <span>
              <select value={dish?.id ?? ''} onChange={(e) => choose(e.target.value, dish?.servings ?? 4)}>
                <option value="" disabled>Yemek seç</option>
                <optgroup label="Hepsi İZMAR fiyatıyla">
                  {group((v, m) => !v && !m).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </optgroup>
                <optgroup label="Sebzesi hal fiyatıyla">
                  {group((v, m) => v > 0 && !m).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </optgroup>
                <optgroup label="Eksik malzemesi olanlar">
                  {group((_, m) => m > 0).map((r) => <option key={r.id} value={r.id}>{r.name} ({partOf.get(r.id)!.missing.length} eksik)</option>)}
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
          <b>Fiyatlar canlı değil.</b> Bugünkü fiyat ve stok farklı olabilir. Teslimat ücreti ve alerjen bilgisi listede yok, alerjin varsa etikete bak.
        </p>
        <section>
          <h2>Sepet</h2>
          {dish && lines.length > 0 && <p className="sub">Miktarı en ucuza getiren paketleri seçtik. Evde olanı eksiye basarak çıkar.</p>}
          {skip.length > 0 && <p className="sub" role="status">Çıkardıkların: {skip.map(nameOf).join(', ')}. Tutara girmiyor.</p>}
          {lines.length === 0 && <p className="sub">Sepet boş. Aşağıdan ürün ara.</p>}
          <ul className="prods">
            {lines.map((l) => {
              const unit = usedUnit(l.item);
              return (
                <li key={l.item.id}>
                  <div className="nm">
                    {keepSize(l.item.name)}
                    {unit && !l.from && (
                      <label className="use">
                        Kullanacağın
                        <input type="number" inputMode="numeric" min={0} max={bought(l)} value={l.used ?? ''} placeholder={String(bought(l))} onChange={(e) => use(l.item.id, e.target.value)} aria-label={`${l.item.name}, kullanacağın miktar (${unit})`} />
                        {unit}
                      </label>
                    )}
                    {l.used != null && l.used > bought(l) && <small>Aldığından fazla, {bought(l).toLocaleString('tr-TR')} {unit} sayıldı</small>}
                    <small>{l.from ? 'Yemeğe giren kısmı' : 'Kullandığın kısmı'} {tl(lineUsed(l))}</small>
                  </div>
                  <span className="pr"><Money value={lineTotal(l)} /></span>
                  <Stepper label={l.item.name} value={amountLabel(l)} onChange={(d) => change(l.item, d)} />
                </li>
              );
            })}
          </ul>
        </section>
        {veg && veg.rows.length > 0 && (
          <section>
            <h2>Sebzeler, hal fiyatıyla</h2>
            <p className="sub">İzmir sebze halinin {dayOf(hal.date)} bültenindeki ortalama toptan fiyat. Market fiyatı değildir, sepet tutarına eklenmez.</p>
            <ul className="li">
              {veg.rows.map((x) => (
                <li key={x.id}>
                  <div className="nm">{catalog.products[x.id].name}<small>{formatAmount(catalog, x.id, x.amount)}, bültendeki adı {x.name}</small></div>
                  <span className="num">~{tl(x.cost)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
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
          Kaynak: <a href={IZMAR_SOURCE.page} target="_blank" rel="noopener noreferrer">İzmir Büyükşehir Belediyesi Açık Veri Portalı, İZMAR Ürünler ve Fiyat Bilgileri</a> ve <a href={HAL_SOURCE} target="_blank" rel="noopener noreferrer">Sebze ve Meyve Hal Fiyatları</a>. Lisans: <a href={IZMAR_SOURCE.licence} target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Adlardaki fazla boşluklar düzeltildi. Öteki marketlerin fiyatları örnek olduğu için burada karşılaştırma yok. Bu sayfa belediyenin ya da İZMAR’ın resmî sayfası değildir.
        </p>
      </div>
    </>
  );
}
