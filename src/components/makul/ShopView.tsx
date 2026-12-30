'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { CATEGORIES, addProducts, catalog, currentArea, inIzmir, normalize, parseShoppingList, staples } from '@/lib/makul';
import type { ShelfSort } from '@/lib/makul/shelf';
import { hasPictures, pictureOfCategory } from '@/lib/makul/pictures';
import { searchShelf } from '@/lib/shelf-client';
import { AllergenNotice } from './Allergens';
import { CameraIcon } from './icons';
import { useMakul } from './MakulProvider';
import { Page } from './Page';
import { handOver } from './pending-list';
import { AreaPicker } from './PriceInfo';
import { ProductCard } from './ProductRow';
import { BoneRows, SlowNote } from './Waiting';

const SORTS: [ShelfSort, string][] = [['onerilen', 'Önerilen'], ['fiyat', 'En ucuz'], ['birim', 'Birim fiyatı']];
/** Reyon seçilmemişken önce bu kadar temel ürün görünür */
const FEW = 10;

/** Gelen sonuçlar. Ürüne girip geri dönen, listeyi bıraktığı yerde bulur */
const seen = new Map<string, { ids: string[]; total: number; page: number }>();
let allShown = false;

export function ShopView() {
  return <Suspense fallback={<Shop urlFind="" urlSort={null} />}><ShopFromUrl /></Suspense>;
}

function ShopFromUrl() {
  const params = useSearchParams();
  return <Shop urlFind={params.get('ara')?.slice(0, 80) ?? ''} urlSort={params.get('sirala')} />;
}

/** Arama ve sıralama adreste durur, böylece geri tuşu onları da getirir */
function Shop({ urlFind, urlSort }: { urlFind: string; urlSort: string | null }) {
  const { state, ready, update } = useMakul();
  const [find, setFind] = useState(urlFind);
  const sort = SORTS.find(([id]) => id === urlSort)?.[0] ?? 'onerilen';
  const [all, setAll] = useState(allShown);
  const written = useRef(urlFind);
  const write = (ara: string, sirala: ShelfSort) => {
    written.current = ara;
    const q = new URLSearchParams({ ...(ara && { ara }), ...(sirala !== 'onerilen' && { sirala }) }).toString();
    try {
      window.history.replaceState(null, '', q ? `?${q}` : location.pathname);
    } catch {
      // Safari çok sık adres değişimini reddeder; arama yine çalışır
    }
  };
  useEffect(() => {
    if (urlFind === written.current) return;
    // Adres dışarıdan değişti: geri tuşu ya da menüdeki Alışveriş
    written.current = urlFind;
    setFind(urlFind);
  }, [urlFind]);
  useEffect(() => {
    if (find.trim() === written.current) return;
    const timer = setTimeout(() => write(find.trim(), sort), 300);
    return () => clearTimeout(timer);
  }, [find, sort]);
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
          <input className="sr" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={inIzmir() ? 'Ürün ara: süt, pirinç, çay' : 'Ürün ara: süt, domates, çay'} aria-label="Ürün ara" autoComplete="off" maxLength={80} />
          <div className="cats" role="group" aria-label="Reyonlar">
            {([['hepsi', 'Hepsi'], ...CATEGORIES] as const).map(([id, name]) => (
              <button
                type="button"
                key={id}
                aria-pressed={!query && state.category === id}
                onClick={() => {
                  setFind('');
                  write('', sort);
                  update({ category: id });
                }}
              >
                {id !== 'hepsi' && pictureOfCategory(id) && <img src={pictureOfCategory(id)!} alt="" width={32} height={32} />}
                {name}
              </button>
            ))}
          </div>
        </>
      }
    >
      {!query && <div className="tools"><AreaPicker /><Link className="o listlink" href="/liste-ekle"><CameraIcon size={20} />Listeni yaz, çek ya da söyle</Link></div>}
      <AllergenNotice />
      {basics.length > 0 && (
        <section>
          <h2>Temel ürünler</h2>
          {!query && <p className="sub">{inIzmir() ? 'Her biri için İZMAR listesinden bir ürün seçtik, adı altında yazar.' : 'Marka fark etmez diyorsan buradan ekle. Yazan fiyat en ucuz marketin.'}{hasPictures && ' Fotoğraflar temsilidir.'}</p>}
          <ul className="shelf">{shown.map((p) => <ProductCard key={p.id} id={p.id} />)}</ul>
          {shown.length < basics.length && <button type="button" className="o" onClick={() => { allShown = true; setAll(true); }}>{basics.length} temel ürünün hepsini göster</button>}
        </section>
      )}
      <section>
        <h2>Bütün ürünler</h2>
        {!query && <p className="sub">Belirli bir marka istiyorsan buradan seç.</p>}
        <div className="cats" role="group" aria-label="Sıralama">
          {SORTS.map(([id, name]) => <button type="button" key={id} aria-pressed={sort === id} onClick={() => write(find.trim(), id)}>{inIzmir() && id === 'fiyat' ? 'Ucuzdan pahalıya' : name}</button>)}
        </div>
        {/* Kayıtlı reyon ve bölge okunmadan arama yapılmaz, yoksa ilk sonuç hemen değişirdi */}
        {!ready ? <BoneRows count={6} className="shelf" /> : <Results key={`${query}|${category}|${sort}|${area}`} id={`${query}|${category}|${sort}|${area}`} text={find.trim()} category={category} sort={sort} area={area} onFind={setFind} />}
      </section>
    </Page>
  );
}

/** Sonuç çıkmayınca: yazım hatasıysa doğrusunu, birden çok ürün yazıldıysa listeyi önerir */
function Instead({ text, onFind }: { text: string; onFind: (text: string) => void }) {
  const router = useRouter();
  const { items } = parseShoppingList(text);
  if (items.length > 1) {
    return <button type="button" className="o" onClick={() => { handOver(text); router.push('/liste-ekle'); }}>Bunu liste olarak aç</button>;
  }
  const name = items.length ? catalog.products[items[0].product].name : '';
  return name && normalize(name) !== normalize(text) ? <button type="button" className="o" onClick={() => onFind(name)}>{name} ara</button> : null;
}

function nothing(text: string, category: string) {
  if (inIzmir()) {
    if (text) return `“${text}” İZMAR listesinde yok. Daha kısa yaz ya da reyonlara bak.`;
    return category === 'sebze' ? 'İZMAR’ın yayımladığı listede taze sebze ve meyve yok.' : 'İZMAR’ın listesinde bu reyondan ürün yok.';
  }
  return text ? `“${text}” bulunamadı. Daha kısa yaz ya da reyonlara bak.` : 'Bu reyonda ürün yok.';
}

function Results(q: { onFind: (text: string) => void; id: string; text: string; category: (typeof CATEGORIES)[number][0] | 'hepsi'; sort: ShelfSort; area: string }) {
  const { id, text, category, sort, area, onFind } = q;
  const [page, setPage] = useState(seen.get(id)?.page ?? 0);
  const [found, setFound] = useState<{ ids: string[]; total: number } | null>(seen.get(id) ?? null);
  const [status, setStatus] = useState<'busy' | 'ok' | 'failed'>(seen.has(id) ? 'ok' : 'busy');

  useEffect(() => {
    if (status !== 'busy') return;
    const stop = new AbortController();
    let late = false;
    const limit = setTimeout(() => {
      late = true;
      stop.abort();
    }, 20_000);
    // Yazarken her harfte istek atma
    const timer = setTimeout(async () => {
      try {
        const r = await searchShelf({ text, category, sort, area, page }, stop.signal);
        addProducts(r.products, r.markets);
        const next = { ids: [...new Set([...(page ? (seen.get(id)?.ids ?? []) : []), ...r.products.map((p) => p.id)])], total: r.total };
        if (seen.size > 30 && !seen.has(id)) seen.clear();
        seen.set(id, { ...next, page });
        setFound(next);
        setStatus('ok');
      } catch {
        if (late || !stop.signal.aborted) setStatus('failed');
      }
    }, page || !text ? 0 : 250);
    return () => {
      clearTimeout(timer);
      clearTimeout(limit);
      stop.abort();
    };
  }, [status, page, id, text, category, sort, area]);
  // Bağlantı gelince kullanıcı dokunmadan yeniden dener
  useEffect(() => {
    if (status !== 'failed') return;
    const again = () => setStatus('busy');
    addEventListener('online', again);
    return () => removeEventListener('online', again);
  }, [status]);

  return (
    <div aria-busy={status === 'busy'}>
      <p className="sub" role="status">
        {found ? (found.total ? `${found.total.toLocaleString('tr-TR')} ürün` : nothing(text, category)) : status === 'busy' ? 'Ürünler geliyor' : ''}
      </p>
      {found?.total === 0 && text && <Instead text={text} onFind={onFind} />}
      {found && found.ids.length > 0 && <ul className="shelf">{found.ids.map((id) => <ProductCard key={id} id={id} />)}</ul>}
      {status === 'busy' && <SlowNote key={page} />}
      {status === 'busy' && !found && <BoneRows count={6} className="shelf" />}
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
          {status === 'busy' ? 'Ürünler geliyor' : 'Daha fazla göster'}
        </button>
      )}
    </div>
  );
}
