'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { addProducts, catalog, countFor, currentArea, engine, formatCount, inIzmir, normalize, parseShoppingList, searchWords } from '@/lib/makul';
import { PhotoError, readPhoto, type PhotoProblem } from '@/lib/photo-text';
import { searchShelf } from '@/lib/shelf-client';
import { AllergenNotice, ProductWarning } from './Allergens';
import { CameraIcon, MicIcon } from './icons';
import { useMakul } from './MakulProvider';
import { Page } from './Page';
import { takeOver } from './pending-list';
import { Picture } from './Picture';
import { keepSize } from './ProductRow';
import { Stepper } from './Stepper';
import { useSpeech } from './useSpeech';
import { BoneRows } from './Waiting';

interface Row {
  text: string;
  product: string;
  count: number;
  on: boolean;
  sure: boolean;
  guessed: boolean;
  /** Aynı satır için seçilebilecek ürünler */
  options: string[];
}
interface Found {
  rows: Row[];
  dishes: { text: string; name: string }[];
  unknown: string[];
  /** Raf araması yapılamadı */
  offline: boolean;
}

const MAX_LOOKUPS = 25;
const PROBLEMS: Record<Exclude<PhotoProblem, 'stopped'>, string> = {
  image: 'Bu dosya açılamadı. JPG ya da PNG bir fotoğraf seç.',
  load: 'Fotoğraf okuyucu inmedi. Bağlantını kontrol edip tekrar dene ya da listeyi yaz.',
  slow: 'Fotoğraf okunamadı, çok uzun sürdü. Yalnızca listeyi gösteren bir fotoğraf dene ya da yaz.',
};
const NO_TEXT = 'Bu fotoğrafta liste okuyamadık. Basılı yazıyı ve ekran görüntüsünü okuyoruz, el yazısını çoğu zaman okuyamıyoruz. Listeni söyleyebilir ya da yazabilirsin.';

/** Sayfadan çıkıp dönen, listesini bıraktığı yerde bulur. Yalnızca bellekte durur */
let kept: { text: string; found: Found | null } = { text: '', found: null };

/** Listeyi ürünlere çevirir. Tam tanınmayan satırlar bütün rafta da aranır; hiçbiri kendiliğinden işaretlenmez */
async function lookUp(text: string, area: string): Promise<Found> {
  const { items, unknown } = parseShoppingList(text);
  const dishes: Found['dishes'] = [];
  const isDish = (line: string) => {
    // "Mercimek" tek başına üründür; yemek saymak için adının tamamı yazılmış olmalı
    const id = engine.parseDishes(line).recipes.find((x) => normalize(line).includes(normalize(engine.recipes[x].name)));
    if (id) dishes.push({ text: line, name: engine.recipes[id].name });
    return Boolean(id);
  };
  const sure = items.filter((x) => x.sure);
  const unsure = items.filter((x) => !x.sure && !isDish(x.text));
  const missing = [...new Set(unknown)].filter((x) => !isDish(x));
  const stop = AbortSignal.timeout(12_000);
  let offline = false;
  const lines = [...unsure.map((x) => x.text), ...missing];
  const hits = await Promise.all(
    lines.map(async (line, i) => {
      const words = searchWords(line);
      if (i >= MAX_LOOKUPS || words.length < 2) return [];
      try {
        const r = await searchShelf({ text: words, category: 'hepsi', sort: 'onerilen', area, page: 0 }, stop);
        const best = r.products.slice(0, 6);
        addProducts(best, r.markets);
        return best.map((p) => p.id);
      } catch {
        offline = true;
        return [];
      }
    }),
  );
  const fromShelf = (line: string, id: string) => countFor(catalog.products[id], line);
  const rows: Row[] = [
    ...sure.map((x) => ({ text: x.text, product: x.product, count: x.count, on: true, sure: true, guessed: x.guessed, options: [x.product] })),
    ...unsure.map((x, i) => {
      const options = [...hits[i], x.product];
      const own = hits[i].length ? fromShelf(x.text, options[0]) : x;
      return { text: x.text, product: options[0], count: own.count, on: false, sure: false, guessed: own.guessed, options };
    }),
    ...missing.flatMap((line, i) => {
      const options = hits[unsure.length + i];
      if (!options.length) return [];
      return [{ text: line, product: options[0], ...fromShelf(line, options[0]), on: false, sure: false, options }];
    }),
  ];
  return { rows, dishes, unknown: missing.filter((_, i) => !hits[unsure.length + i].length), offline };
}

export function AddListView() {
  const { state, undoable, search } = useMakul();
  const router = useRouter();
  const [text, setText] = useState(kept.text);
  const [found, setFound] = useState<Found | null>(kept.found);
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState<{ done: number | null } | null>(null);
  const [fromPhoto, setFromPhoto] = useState(false);
  const [problem, setProblem] = useState('');
  const reading = useRef<AbortController | null>(null);
  const turn = useRef(0);
  const toResults = useRef(false);
  const results = useRef<HTMLHeadingElement>(null);
  const files = useRef<HTMLInputElement>(null);
  const before = useRef('');
  const area = state.area ?? currentArea();

  useEffect(() => {
    kept = { text, found };
  }, [text, found]);
  useEffect(() => () => reading.current?.abort(), []);
  // Yeni sonuç gelince klavye ve ekran okuyucu sonuçlara geçer; geri dönüşte sayfa yerinde kalır
  useEffect(() => {
    if (found && toResults.current) results.current?.focus();
    toResults.current = false;
  }, [found]);

  const write = (value: string) => {
    turn.current++;
    setBusy(false);
    setText(value.slice(0, 5000));
    if (!value) setFromPhoto(false);
    setFound(null);
    setProblem('');
  };
  const check = useCallback(async (value: string) => {
    const mine = ++turn.current;
    setProblem('');
    setFound(null);
    setBusy(true);
    const next = await lookUp(value, area);
    if (mine !== turn.current) return;
    setBusy(false);
    setFound(next);
    toResults.current = true;
  }, [area]);

  // Ana sayfadaki kutuya yazılan liste burada açılır
  useEffect(() => {
    const list = takeOver();
    if (!list) return;
    setText(list);
    void check(list);
  }, [check]);

  const join = (value: string) => [before.current.trim(), value].filter(Boolean).join('\n').slice(0, 5000);
  const speech = useSpeech({
    long: true,
    onText: (heard) => write(join(heard)),
    onDone: (heard) => {
      const all = join(heard);
      setText(all);
      void check(all);
    },
    onProblem: setProblem,
  });

  const read = async (file: File | undefined) => {
    if (!file || photo) return;
    const stop = new AbortController();
    reading.current = stop;
    setProblem('');
    setPhoto({ done: null });
    try {
      const lines = await readPhoto(file, stop.signal, (done) => !stop.signal.aborted && setPhoto({ done }));
      if (stop.signal.aborted) return;
      if (lines.split('\n').length < 3 && !parseShoppingList(lines).items.length) return setProblem(NO_TEXT);
      setFromPhoto(true);
      const all = join(lines);
      setText(all);
      void check(all);
    } catch (e) {
      const kind = e instanceof PhotoError ? e.kind : 'load';
      if (kind !== 'stopped') setProblem(PROBLEMS[kind]);
    } finally {
      if (reading.current === stop) {
        reading.current = null;
        setPhoto(null);
      }
    }
  };
  const startRead = (file: File | undefined) => {
    before.current = text;
    void read(file);
  };

  const change = (at: number, next: Partial<Row>) =>
    setFound((f) => f && { ...f, rows: f.rows.map((r, i) => (i === at ? { ...r, ...next } : r)) });
  const chosen = found?.rows.filter((r) => r.on) ?? [];
  const add = () => {
    undoable((s) => {
      const extra = { ...s.extra };
      for (const x of chosen) {
        extra[x.product] = (extra[x.product] ?? 0) + x.count;
        if (!extra[x.product]) delete extra[x.product];
      }
      return { extra };
    }, `${chosen.length} ürün sepete eklendi`);
    setText('');
    setFound(null);
    kept = { text: '', found: null };
    router.push('/sepet');
  };
  const locked = photo !== null || speech.listening;

  return (
    <Page
      zone={
        <div className="reading addlist">
          <h1>Listeni ekle</h1>
          <p>Yaz, fotoğrafını çek ya da söyle. Sepete girmeden önce birlikte kontrol ederiz.</p>
          <div className="ways">
            <input
              ref={files}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                startRead(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button type="button" className="o" disabled={locked} onClick={() => files.current?.click()}><CameraIcon size={22} />Fotoğraf</button>
            {speech.supported && (
              <button
                type="button"
                className={`o ${speech.listening ? 'on' : ''}`}
                disabled={photo !== null}
                onClick={() => {
                  if (!speech.listening) before.current = text;
                  setProblem('');
                  speech.toggle();
                }}
              >
                <MicIcon size={22} />{speech.listening ? 'Bitti' : 'Söyle'}
              </button>
            )}
          </div>
          {speech.listening && <p className="voice" role="status"><b>Dinliyoruz.</b> “İki kilo domates, bir litre süt” gibi söyle, bitince “Bitti”ye dokun.</p>}
          {photo && (
            <div className="reading" role="status">
              <b>{photo.done === null ? 'Fotoğraf hazırlanıyor' : 'Fotoğraf okunuyor'}</b>
              <progress aria-label="Fotoğraf okuma" max={1} value={photo.done ?? undefined} />
              {photo.done === null && <span className="voice">İlk seferde yaklaşık 4 MB’lık okuyucu iner.</span>}
              <button type="button" className="t" onClick={() => reading.current?.abort()}>Vazgeç</button>
            </div>
          )}
          {problem && <p className="voice" role="alert"><b>{problem}</b></p>}
          <label className="f">
            Alışveriş listen
            <textarea
              rows={6}
              maxLength={5000}
              value={text}
              readOnly={locked}
              onChange={(e) => write(e.target.value)}
              onPaste={(e) => {
                const image = Array.from(e.clipboardData.files).find((f) => f.type.startsWith('image/'));
                if (!image) return;
                e.preventDefault();
                startRead(image);
              }}
              placeholder={'2 kg domates\n1 litre süt\n10 yumurta'}
            />
          </label>
          {!found && <button type="button" className="b" disabled={!text.trim() || locked || busy} onClick={() => check(text)}>{busy ? 'Ürünler aranıyor' : 'Ürünleri bul'}</button>}
          <p className="voice">
            Fotoğrafta basılı yazıyı ve ekran görüntüsünü okuruz; el yazısını henüz pek okuyamıyoruz. Fotoğraf cihazında okunur, bize gönderilmez.{' '}
            {speech.supported === false ? 'Bu tarayıcıda sesle yazma yok; klavyende mikrofon varsa onunla söyleyebilirsin.' : 'Sesi yazıya tarayıcın çevirir, bunun için kendi sunucusunu kullanabilir.'}
          </p>
        </div>
      }
    >
      {busy && <BoneRows count={4} />}
      {found && (
        <section>
          <h2 ref={results} tabIndex={-1}>{found.rows.length ? 'Doğru anladık mı?' : 'Tanıdığımız bir ürün çıkmadı'}</h2>
          <p className="sub">
            {found.rows.length ? 'Yanlış olanın işaretini kaldır, miktarı düzelt. Emin olamadıklarımız işaretsiz.' + (fromPhoto ? ' Fotoğrafta sayılar yanlış okunabilir, miktarlara mutlaka bak.' : '') : 'Yukarıdaki yazıyı düzeltip yeniden dene. Her satıra bir ürün yazman yeter.'}
          </p>
          {found.rows.length > 0 && (
            <ul className="li found">
              {found.rows.map((x, i) => {
                const p = catalog.products[x.product];
                return (
                  <li key={`${i}-${x.text}`}>
                    <label className="chk nm">
                      <input type="checkbox" checked={x.on} onChange={() => change(i, { on: !x.on })} />
                      <Picture product={p} size="mini" />
                      <span>
                        {keepSize(p.name)}
                        <small>
                          “{x.text}”{!x.sure && ' için bunu mu istedin?'}
                          {x.guessed && ' Miktarı tahmin ettik.'}
                        </small>
                        {inIzmir() && !engine.hasPrice(x.product) && <small>İZMAR listesinde yok</small>}
                        <ProductWarning id={x.product} />
                      </span>
                    </label>
                    <span className="side">
                      <Stepper label={p.name} value={formatCount(catalog, x.product, x.count)} onChange={(d) => change(i, { count: Math.min(60, Math.max(1, x.count + d)), guessed: false })} />
                    </span>
                    {x.options.length > 1 && (
                      <label className="swap">
                        Başka ürün seç
                        <select
                          value={x.product}
                          onChange={(e) => change(i, { product: e.target.value, on: true, ...countFor(catalog.products[e.target.value], x.text) })}
                        >
                          {x.options.map((id) => <option key={id} value={id}>{keepSize(catalog.products[id].name)}</option>)}
                        </select>
                      </label>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {found.dishes.map((d) => (
            <div className="say" key={d.text}>
              <b>{d.name} bir yemek</b>
              <p>Malzemelerini açıp sepete oradan ekleyebilirsin. Bu liste burada kalır.</p>
              <button type="button" className="o" onClick={() => { search(d.text); router.push('/yemek'); }}>Malzemelerini aç</button>
            </div>
          ))}
          {found.unknown.length > 0 && (
            <div className="say">
              <b>{found.offline ? 'Bunları arayamadık' : 'Bunları bulamadık'}</b>
              <p>{found.unknown.map((x) => `“${x}”`).join(', ')}</p>
              <p>{found.offline ? 'Bağlantını kontrol et.' : 'Yukarıda yazıyı düzeltebilir ya da '}{!found.offline && <><Link href="/alisveris">Alışveriş</Link>’te arayabilirsin.</>}</p>
              <button type="button" className="o" onClick={() => check(text)}>Yeniden bul</button>
            </div>
          )}
          <AllergenNotice />
          {found.rows.length > 0 && (
            <button type="button" className="b" disabled={!chosen.length} onClick={add}>{chosen.length ? `${chosen.length} ürünü sepete ekle` : 'Eklemek için ürün işaretle'}</button>
          )}
        </section>
      )}
    </Page>
  );
}
