'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { catalog, engine, recipes, type CartLine, type MarketQuote, type Meal, type Order } from '@/lib/makul';
import { initialState, remember, restoreState, type AppState, type PastBasket } from '@/lib/makul/state';

const STORAGE_KEY = 'makulmarket-v1';

interface Choice {
  orders: Order[];
  /** Hiçbir siparişe giremeyen ürünler */
  left: CartLine[];
}

interface MakulContextValue {
  state: AppState;
  /** Tarayıcıdaki kayıt okundu mu? Okunmadan sepet boş sanılmasın */
  ready: boolean;
  update: (change: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  meals: Meal[];
  cart: CartLine[];
  quotes: MarketQuote[];
  quoteOptions: { delivery: boolean; picked: Record<number, number> };
  changeCount: (product: string, delta: number) => void;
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
  notify: (text: string) => void;
  message: string;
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
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const load = (json: string | null) => {
      try {
        if (json) setState(restoreState(JSON.parse(json), catalog, recipes));
      } catch {
        // Bozuk kayıt: varsayılanla devam et
      }
    };
    try {
      load(localStorage.getItem(STORAGE_KEY));
    } catch {
      // Depolama kapalı: site yine çalışır, yalnızca hatırlamaz
    }
    setReady(true);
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

  const update = useCallback<MakulContextValue['update']>((change) => {
    setState((s) => {
      const next = { ...s, ...(typeof change === 'function' ? change(s) : change) };
      const mealsChanged = JSON.stringify(mealsOf(s)) !== JSON.stringify(mealsOf(next));
      return mealsChanged ? { ...next, extra: additionsOnly(next.extra) } : next;
    });
  }, []);

  const notify = useCallback((text: string) => {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(''), 2600);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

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

  const choose = useCallback(
    (choice: string) =>
      update((s) => ({
        choice,
        ticked: [],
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

  const derived = useMemo(() => {
    const meals = mealsOf(state);
    const cart = engine.buildCart(meals, state.extra, state.atHome);
    const picked = Object.fromEntries(
      catalog.markets.flatMap((m, i) => (m.id in state.picked ? [[i, state.picked[m.id]]] : [])),
    );
    const quoteOptions = { delivery: state.delivery, picked };
    const quotes = cart.length ? engine.quote(cart, quoteOptions) : [];
    let choice: Choice | null = null;
    if (state.choice === 'split') {
      const split = cart.length ? engine.split(cart, quoteOptions) : null;
      if (split) choice = { orders: split.orders, left: [] };
    } else if (state.choice) {
      const q = quotes.find((x) => x.info.id === state.choice);
      if (q && q.status !== 'below-min' && q.status !== 'no-delivery') {
        choice = q.rest ? { orders: [q, q.rest], left: [] } : { orders: [q], left: q.missing };
      }
    }
    return { meals, cart, quoteOptions, quotes, choice };
  }, [state.meals, state.plan, state.extra, state.atHome, state.delivery, state.picked, state.choice]);

  const value = useMemo(
    () => ({ state, ready, update, changeCount, search, draftDish, choose, bringBack, replace, notify, message, ...derived }),
    [state, ready, update, changeCount, search, draftDish, choose, bringBack, replace, notify, message, derived],
  );
  return <MakulContext.Provider value={value}>{children}</MakulContext.Provider>;
}
