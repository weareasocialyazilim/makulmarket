'use client';

import { areaFor, type Address } from '@/lib/makul/address';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { IZMAR_ID, IZMIR, addProducts, catalog, engine, fullCatalog, inIzmir, izmirData, recipes, setArea, type CartLine, type MarketQuote, type Meal, type Order, type When } from '@/lib/makul';
import { isIzmarId, isShelfId } from '@/lib/makul/matching';
import { fetchByIds, loadIzmir } from '@/lib/shelf-client';
import { initialState, remember, restoreState, type AppState, type PastBasket } from '@/lib/makul/state';

/** Bu durumdaki market sepeti gönderemez */
export const CANNOT_SEND: MarketQuote['status'][] = ['below-min', 'no-time', 'no-delivery'];
const STORAGE_KEY = 'makulmarket-v1';

interface Choice {
  orders: Order[];
  /** Hiçbir siparişe giremeyen ürünler */
  left: CartLine[];
}

interface MakulContextValue {
  /** İzmir'de teslimat bilgisi olmadığı için `delivery` burada hep kapalıdır */
  state: AppState;
  /** Kaydedilen hâli. Hesaba bu gider */
  saved: AppState;
  /** Tarayıcıdaki kayıt okundu mu? */
  hydrated: boolean;
  /** Tarayıcıdaki kayıt ve sepetteki markalı ürünler geldi mi? Gelmeden sepet boş sanılmasın */
  ready: boolean;
  /** Adresi değiştirir, fiyatlar da adresinkine döner. Fiyat listesi inmeden geçmez; inmezse false döner */
  goTo: (address: Address | null) => Promise<boolean>;
  moving: boolean;
  /** İzmir seçili ama fiyat listesi alınamadı */
  noPrices: boolean;
  retryPrices: () => void;
  /** Sepette olup öbür listeye ait olduğu için burada görünmeyen ürün sayısı */
  hidden: number;
  update: (change: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  meals: Meal[];
  cart: CartLine[];
  quotes: MarketQuote[];
  quoteOptions: { delivery: boolean; picked: Record<number, number>; when: When };
  changeCount: (product: string, delta: number) => void;
  /** Birkaç ürünü birden ekler, tek dokunuşla geri alınır */
  addItems: (counts: Record<string, number>, text: string) => void;
  /** Markalı bir ürünün yerine benzerini koyar */
  swapItem: (from: string, to: string, count: number) => void;
  search: (text: string) => boolean;
  /** Listeden seçilen yemeği malzemeleriyle açar */
  draftDish: (recipe: string) => void;
  /** Marketi seçer ve sepeti geçmişe yazar */
  choose: (choice: string) => void;
  /** Geçmiş bir sepeti şimdikinin yerine koyar */
  bringBack: (basket: PastBasket) => void;
  /** Hesaptan gelen kaydı olduğu gibi yazar */
  replace: (next: AppState) => void;
  choice: Choice | null;
  /** Bu sepet ve bu market için sipariş verildiyse zamanı */
  orderedAt: number | null;
  /** Siparişi verdim ya da vermedim */
  setOrdered: (done: boolean) => void;
  /** Sepette olup bilgisi alınamayan ürün sayısı. Bunlar toplamlara girmez */
  unloaded: number;
  retryItems: () => void;
  notify: (text: string) => void;
  /** Sepeti ya da planı değiştirir ve kısa süre "Geri al" düğmesi gösterir */
  undoable: (change: Partial<AppState> | ((s: AppState) => Partial<AppState>), text: string) => void;
  /** Ürünü miktarına bakmadan sepetten çıkarır */
  remove: (product: string) => void;
  message: string;
  undo: (() => void) | null;
}

const MakulContext = createContext<MakulContextValue | null>(null);

export const useMakul = () => {
  const value = useContext(MakulContext);
  if (!value) throw new Error('useMakul, MakulProvider içinde kullanılmalı');
  return value;
};

const mealsOf = (s: AppState) => [...s.meals, ...(s.plan.inCart ? engine.planMeals(s.plan) : [])];

/** Yemekler değişince eski eksiltmeler anlamını yitirir, yalnızca eklemeler kalır */
const additionsOnly = (extra: Record<string, number>) =>
  Object.fromEntries(Object.entries(extra).filter(([, n]) => n > 0));

function countChange(s: AppState, product: string, delta: number): Partial<AppState> {
  const meals = mealsOf(s);
  const find = (extra: Record<string, number>) =>
    engine.buildCart(meals, extra, s.atHome).find((x) => x.product === product)?.count ?? 0;
  const neededByMeal = meals.some((m) => engine.ingredientsOf(m).some((i) => i.product === product));
  const count = find(s.extra);
  const extra = { ...s.extra };

  if (count + delta <= 0) {
    delete extra[product];
    // Yemeğin istediği ürün sıfırlandıysa evde var demektir
    if (find(extra)) return { extra, atHome: [...s.atHome, product], plan: { ...s.plan, log: null } };
    return { extra };
  }
  if (delta > 0 && !count && neededByMeal && s.atHome.includes(product)) {
    return { atHome: s.atHome.filter((p) => p !== product), plan: { ...s.plan, log: null } };
  }
  extra[product] = (extra[product] || 0) + delta;
  if (!extra[product]) delete extra[product];
  return { extra };
}

export function MakulProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  /** Sepetteki markalı ürünler en az bir kez istendi */
  const [asked, setAsked] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loads, setLoads] = useState(0);
  const [moving, setMoving] = useState(false);
  const [noPrices, setNoPrices] = useState(false);
  const [message, setMessage] = useState('');
  const [undo, setUndo] = useState<(() => void) | null>(null);
  const latest = useRef(state);
  latest.current = state;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // `catalog` ve `engine` seçili bölgeyi gösterir; alt bileşenler hesaplamadan önce değişmeli
  setArea(state.area);
  const izmir = inIzmir();
  const waiting = izmir && !izmirData();

  const wanted = useMemo(
    () => [...new Set([state.extra, ...state.history.map((h) => h.extra)].flatMap(Object.keys))].filter((id) => isShelfId(id) && isIzmarId(id) === izmir && !Object.hasOwn(catalog.products, id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.extra, state.history, state.area, loads],
  );
  const unloaded = failed ? wanted.filter((id) => id in state.extra).length : 0;
  const hidden = Object.entries(state.extra).filter(([id, n]) => n > 0 && isShelfId(id) && isIzmarId(id) !== izmir).length;
  const ready = hydrated && !waiting && (asked || !wanted.length);

  useEffect(() => {
    const load = (json: string | null) => {
      try {
        if (json) setState(restoreState(JSON.parse(json), fullCatalog, recipes));
      } catch {
        // Bozuk kayıt: varsayılanla devam et
      }
    };
    try {
      load(localStorage.getItem(STORAGE_KEY));
    } catch {
      // Depolama kapalı: site yine çalışır, yalnızca hatırlamaz
    }
    setHydrated(true);
    const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && load(e.newValue);
    addEventListener('storage', onStorage);
    return () => removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, plan: { ...state.plan, log: null } }));
    } catch {
      // Depolama kapalı ya da dolu
    }
  }, [state, ready]);

  const notify = useCallback((text: string) => {
    clearTimeout(timer.current);
    setMessage(text);
    setUndo(null);
    timer.current = setTimeout(() => setMessage(''), 2600);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Kayıtta ya da hesapta İzmir seçiliyse liste şimdi iner
  useEffect(() => {
    if (!hydrated || !waiting || noPrices) return;
    let off = false;
    loadIzmir().then(() => !off && setLoads((n) => n + 1), () => !off && setNoPrices(true));
    return () => {
      off = true;
    };
  }, [hydrated, waiting, noPrices]);
  const retryPrices = useCallback(() => setNoPrices(false), []);

  const wantedKey = wanted.join();
  useEffect(() => {
    if (!hydrated || !wantedKey || failed || waiting) return;
    const ids = wantedKey.split(',');
    let off = false;
    // İzmir'in bütün listesi tarayıcıda: orada olmayan ürün listeden çıkmıştır
    (izmir ? Promise.resolve({ products: [], markets: [] }) : fetchByIds(ids))
      .then(({ products, markets }) => {
        if (off) return;
        addProducts(products, markets);
        const gone = ids.filter((id) => !Object.hasOwn(catalog.products, id));
        const keep = (extra: Record<string, number>) => Object.fromEntries(Object.entries(extra).filter(([id]) => !gone.includes(id)));
        if (gone.length) {
          setState((s) => {
            const left = gone.filter((id) => id in s.extra).length;
            if (left) queueMicrotask(() => notify(`${left} ürün artık ${izmir ? 'İZMAR listesinde yok' : 'satışta görünmüyor'}, sepetten çıkarıldı`));
            return {
              ...s,
              extra: keep(s.extra),
              history: s.history.map((h) => ({ ...h, extra: keep(h.extra) })).filter((h) => h.meals.length || Object.keys(h.extra).length),
            };
          });
        }
        setLoads((n) => n + 1);
        setAsked(true);
      })
      .catch(() => {
        if (off) return;
        setFailed(true);
        setAsked(true);
      });
    return () => {
      off = true;
    };
  }, [hydrated, wantedKey, failed, waiting, izmir, notify]);
  const retryItems = useCallback(() => setFailed(false), []);

  const update = useCallback<MakulContextValue['update']>((change) => {
    setState((s) => {
      const next = { ...s, ...(typeof change === 'function' ? change(s) : change) };
      const mealsChanged = JSON.stringify(mealsOf(s)) !== JSON.stringify(mealsOf(next));
      return mealsChanged ? { ...next, extra: additionsOnly(next.extra) } : next;
    });
    // Sepet yeniden değişti: eski "Geri al" artık yeni değişikliği de silerdi
    setUndo((u) => {
      if (u) setMessage('');
      return null;
    });
  }, []);

  const undoable = useCallback<MakulContextValue['undoable']>(
    (change, text) => {
      const { meals, extra, atHome, plan, choice, picked, ticked, ordered } = latest.current;
      update(change);
      clearTimeout(timer.current);
      const clear = () => {
        setMessage('');
        setUndo(null);
      };
      setMessage(text);
      setUndo(() => () => {
        setState((s) => ({ ...s, meals, extra, atHome, plan, choice, picked, ticked, ordered }));
        clear();
      });
      timer.current = setTimeout(clear, 7000);
    },
    [update],
  );

  const search = useCallback(
    (text: string) => {
      const found = engine.parseDishes(text);
      update((s) => {
        const servings = found.servings ?? s.servings;
        return { query: text, servings, draft: found.recipes.map((recipe) => ({ recipe, servings, swaps: [] })) };
      });
      return found.recipes.length > 0;
    },
    [update],
  );

  const draftDish = useCallback(
    (recipe: string) => update((s) => ({ query: '', draft: [{ recipe, servings: s.servings, swaps: [] }] })),
    [update],
  );

  const changeCount = useCallback(
    (product: string, delta: number) => update((s) => countChange(s, product, delta)),
    [update],
  );

  const remove = useCallback(
    (product: string) =>
      undoable((s) => {
        const count = engine.buildCart(mealsOf(s), s.extra, s.atHome).find((x) => x.product === product)?.count ?? 0;
        return countChange(s, product, -count);
      }, `${catalog.products[product].name} çıkarıldı`),
    [undoable],
  );

  const addItems = useCallback(
    (counts: Record<string, number>, text: string) =>
      undoable((s) => {
        const { extra, atHome, plan } = Object.entries(counts).reduce((now, [id, n]) => ({ ...now, ...countChange(now, id, n) }), s);
        return { extra, atHome, plan };
      }, text),
    [undoable],
  );

  const swapItem = useCallback(
    (from: string, to: string, count: number) =>
      undoable(({ extra: { [from]: _, ...extra } }) => ({ extra: { ...extra, [to]: (extra[to] ?? 0) + count } }), `Yerine ${catalog.products[to].name} geldi`),
    [undoable],
  );

  const choose = useCallback(
    (choice: string) =>
      update((s) => ({
        choice,
        ticked: [],
        ordered: null,
        history: remember(s.history, { at: Date.now(), meals: mealsOf(s), extra: s.extra, atHome: s.atHome }),
      })),
    [update],
  );

  // `update` yemek değişince eksiltmeleri siler; geçmiş sepet ise olduğu gibi gelmeli
  const bringBack = useCallback(
    ({ meals, extra, atHome }: PastBasket) =>
      setState((s) => ({ ...s, meals, extra, atHome, choice: null, ticked: [], plan: { ...s.plan, inCart: false, log: null } })),
    [],
  );

  const replace = useCallback((next: AppState) => setState(next), []);

  const asking = useRef(0);
  const goTo = useCallback(
    async (address: Address | null) => {
      const area = address && areaFor(address, fullCatalog);
      if (address && !area) return false;
      const mine = ++asking.current;
      if (area === IZMIR && !izmirData()) {
        setMoving(true);
        try {
          await loadIzmir();
        } catch {
          if (mine === asking.current) {
            setMoving(false);
            notify('Fiyat listesi alınamadı. Bağlantını kontrol edip yeniden dene.');
          }
          return false;
        }
        // Beklerken başka adres seçildi
        if (mine !== asking.current) return false;
      }
      setMoving(false);
      setNoPrices(false);
      // Aynı fiyatların geçerli olduğu adres, seçilen marketi ve listeyi bozmaz
      const same = (latest.current.area ?? fullCatalog.areas[0]) === (area ?? fullCatalog.areas[0]);
      update((s) => same ? { address, area } : ({ address, area, picked: {}, choice: null, ticked: [], ordered: null, plan: { ...s.plan, log: null } }));
      return true;
    },
    [update, notify],
  );

  const derived = useMemo(() => {
    const meals = mealsOf(state);
    const cart = engine.buildCart(meals, state.extra, state.atHome);
    const picked = Object.fromEntries(
      catalog.markets.flatMap((m, i) => (m.id in state.picked ? [[i, state.picked[m.id]]] : [])),
    );
    const quoteOptions = { delivery: state.delivery && !inIzmir(), picked, when: state.when };
    const quotes = cart.length ? engine.quote(cart, quoteOptions) : [];
    let choice: Choice | null = null;
    if (inIzmir()) {
      // Tek market: listede fiyatı olmayanlar da işaretlenebilsin diye ayrı durur
      if (state.choice === IZMAR_ID && cart.length) choice = { orders: quotes.filter((q) => q.items.length), left: cart.filter((x) => !engine.hasPrice(x.product)) };
    } else if (state.choice === 'split') {
      const split = cart.length ? engine.split(cart, quoteOptions) : null;
      if (split) choice = { orders: split.orders, left: [] };
    } else if (state.choice) {
      const q = quotes.find((x) => x.info.id === state.choice);
      if (q && !CANNOT_SEND.includes(q.status)) {
        choice = q.rest ? { orders: [q, q.rest], left: [] } : { orders: [q], left: q.missing };
      }
    }
    const orderKey = `${state.choice}|${quoteOptions.delivery}${quoteOptions.delivery && state.when !== 'any' ? state.when : ''}|${cart.map((x) => `${x.product}:${x.count}`).join()}`;
    return { meals, cart, quoteOptions, quotes, choice, orderKey };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.meals, state.plan, state.extra, state.atHome, state.delivery, state.when, state.area, state.picked, state.choice, loads]);

  const { orderKey, ...shared } = derived;
  const orderedAt = derived.choice && state.ordered?.key === orderKey ? state.ordered.at : null;
  const setOrdered = useCallback((done: boolean) => update({ ordered: done ? { key: orderKey, at: Date.now() } : null }), [update, orderKey]);

  const value = useMemo(
    () => ({ orderedAt, setOrdered, state: izmir ? { ...state, delivery: false } : state, saved: state, hydrated, goTo, moving, noPrices, retryPrices, hidden, ready, update, changeCount, addItems, swapItem, search, draftDish, choose, bringBack, replace, unloaded, retryItems, notify, undoable, remove, message, undo, ...shared }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [orderedAt, setOrdered, state, hydrated, goTo, moving, noPrices, retryPrices, hidden, ready, update, changeCount, addItems, swapItem, search, draftDish, choose, bringBack, replace, unloaded, retryItems, notify, undoable, remove, message, undo, derived],
  );
  return <MakulContext.Provider value={value}>{children}</MakulContext.Provider>;
}
