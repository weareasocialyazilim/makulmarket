'use client';

import { useEffect, useState } from 'react';
import { CATEGORIES, addProducts, currentArea, normalize, staples } from '@/lib/makul';
import type { ShelfSort } from '@/lib/makul/shelf';
import { searchShelf } from '@/lib/shelf-client';
import { AllergenNotice } from './Allergens';
import { useMakul } from './MakulProvider';
import { Page } from './Page';
import { PasteList } from './PasteList';
import { AreaPicker } from './PriceInfo';
import { ProductRow } from './ProductRow';

const SORTS: [ShelfSort, string][] = [['onerilen', 'Önerilen'], ['fiyat', 'En ucuz'], ['birim', 'Birim fiyatı']];
/** Reyon seçilmemişken önce bu kadar temel ürün görünür */
const FEW = 8;

export function ShopView() {
  const { state, ready, update } = useMakul();
  const [find, setFind] = useState('');
  const [sort, setSort] = useState<ShelfSort>('onerilen');
  const [all, setAll] = useState(false);
  const query = normalize(find.trim());
  const category = query ? 'hepsi' : state.category;
  const basics = staples().filter((p) => (query ? normalize(p.name).includes(query) : category === 'hepsi' || p.category === category));
  const shown = all || query || category !== 'hepsi' ? basics : basics.slice(0, FEW);
  const area = state.area ?? currentArea();

  return (
    <Page
      zone={
        <>
          <h1>Alışveriş</h1>
          <input className="sr" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Ürün ara: süt, domates, çay" aria-label="Ürün ara" autoComplete="off" />
          <div className="cats" role="group" aria-label="Reyonlar">
            {([['hepsi', 'Hepsi'], ...CATEGORIES] as const).map(([id, name]) => (
              <button
                type="button"
                key={id}
                aria-pressed={!query && state.category === id}
                onClick={() => {
                  setFind('');
                  update({ category: id });
                }}
              >
                {name}
              </button>
            ))}
          </div>
        </>
      }
    >
      <AreaPicker />
      <PasteList />
      <AllergenNotice />
      {basics.length > 0 && (
        <section>
          <h2>Marka fark etmez</h2>
          <p className="sub">Bunlarda her marketin en ucuz markasını sayarız.</p>
          <ul className="prods">{shown.map((p) => <ProductRow key={p.id} id={p.id} />)}</ul>
          {shown.length < basics.length && <button type="button" className="o" onClick={() => setAll(true)}>{basics.length} temel ürünün hepsini göster</button>}
        </section>
      )}
      <section>
        <h2>Bütün ürünler</h2>
        <div className="cats" role="group" aria-label="Sıralama">
          {SORTS.map(([id, name]) => <button type="button" key={id} aria-pressed={sort === id} onClick={() => setSort(id)}>{name}</button>)}
        </div>
        {/* Kayıtlı reyon ve bölge okunmadan arama yapılmaz, yoksa ilk sonuç hemen değişirdi */}
        {ready && <Results key={`${query}|${category}|${sort}|${area}`} text={find.trim()} category={category} sort={sort} area={area} />}
      </section>
    </Page>
  );
}

function Results(q: { text: string; category: (typeof CATEGORIES)[number][0] | 'hepsi'; sort: ShelfSort; area: string }) {
  const { text, category, sort, area } = q;
  const [page, setPage] = useState(0);
  const [found, setFound] = useState<{ ids: string[]; total: number } | null>(null);
  const [status, setStatus] = useState<'busy' | 'ok' | 'failed'>('busy');

  useEffect(() => {
    if (status !== 'busy') return;
    const stop = new AbortController();
    // Yazarken her harfte istek atma
    const timer = setTimeout(async () => {
      try {
        const r = await searchShelf({ text, category, sort, area, page }, stop.signal);
        addProducts(r.products, r.markets);
        setFound((f) => ({ ids: [...new Set([...(f?.ids ?? []), ...r.products.map((p) => p.id)])], total: r.total }));
        setStatus('ok');
      } catch {
        if (!stop.signal.aborted) setStatus('failed');
      }
    }, page || !text ? 0 : 250);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [status, page, text, category, sort, area]);

  return (
    <div aria-busy={status === 'busy'}>
      <p className="sub" role="status">
        {found ? (found.total ? `${found.total.toLocaleString('tr-TR')} ürün` : `“${text}” bulunamadı. Daha kısa yaz ya da reyonlara bak.`) : status === 'busy' ? 'Ürünler geliyor' : ''}
      </p>
      {found && found.ids.length > 0 && <ul className="prods">{found.ids.map((id) => <ProductRow key={id} id={id} />)}</ul>}
      {status === 'failed' && (
        <p className="miss">Ürünler alınamadı, bağlantını kontrol et. <button type="button" className="t" onClick={() => setStatus('busy')}>Tekrar dene</button></p>
      )}
      {found && status !== 'failed' && found.ids.length < found.total && (
        <button
          type="button"
          className="o"
          disabled={status === 'busy'}
          onClick={() => {
            setPage(page + 1);
            setStatus('busy');
          }}
        >
          {status === 'busy' ? 'Geliyor' : 'Daha fazla göster'}
        </button>
      )}
    </div>
  );
}
