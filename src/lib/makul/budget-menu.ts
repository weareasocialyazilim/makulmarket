import type { Allow, Engine } from './engine.ts';
import { halPart, type HalPrices } from './hal.ts';
import type { Meal } from './types.ts';

/*
 * Bütçeye göre haftalık menü. Yalnızca bütün malzemesinin fiyatı bilinen ev yemekleri girer.
 * Bütçeyle, haftayı tek başına tamamlayan en uygun marketin teslimat dahil tutarı karşılaştırılır.
 * Hal fiyatı olan bölgede marketin listesinde olmayan sebze o fiyatla bilinir, ama bütçeye katılmaz.
 */
export interface MenuAsk {
  servings: number;
  budget: number;
  atHome: string[];
  delivery: boolean;
  allow?: Allow;
  /** Yerinde kalacak yemekler: yalnızca boş günler doldurulurken */
  keep?: (string | null)[];
  /** Daha önce gösterilen yemekler ve kaç kez gösterildikleri. Yenisi istenince geri plana düşer */
  shown?: Record<string, number>;
}
export interface BudgetMenu {
  days: (string | null)[];
  /** Dolan gün sayısı, yerinde kalanlar dahil */
  filled: number;
  /** Yedi günün en az tutarı. Yeterli yemek yoksa null */
  weekFrom: number | null;
  /** Fiyatı tam bilinen, kişiye uygun yemek sayısı */
  choices: number;
}

type Kind = 'et' | 'bakliyat' | 'diger';
interface Dish {
  id: string;
  kind: Kind;
  soup: boolean;
  /** Yemeği belirleyen malzemeler: haftada iki kez aynısı gelmesin */
  stars: string[];
  /** Marketten alınacaklar */
  needs: [product: string, amount: number][];
  hal: number;
  /** Bütün malzemesinin fiyatı biliniyor */
  complete: boolean;
}

const EPS = 1e-6;
/** Sipariş edilemeyen haftayı (minimum sepetin altı, eksik ürün) en sona atar */
const NO_ORDER = 1e6;
const WEEK = 7;
const MEAT = ['kiyma', 'kusbasi'];
const PULSES = ['fasulye', 'nohut', 'barbunya', 'kmercimek', 'ymercimek'];
const STARS = ['patlican', 'ispanak', 'kabak', 'mantar', 'makarna', 'kmercimek', 'bulgur', 'patates'];
/** Yedi günde her türden en az ve en çok kaç yemek olsun */
const BALANCE: Record<Kind, [min: number, max: number]> = { et: [2, 3], bakliyat: [1, 2], diger: [2, 4] };

const outside = (n: number, [min, max]: [number, number]) => Math.max(0, min - n, n - max);

export function menuForBudget(engine: Engine, hal: HalPrices, ask: MenuAsk): BudgetMenu {
  const { products, markets } = engine.catalog;
  const keep = ask.keep ?? Array<string | null>(WEEK).fill(null);

  const dish = (id: string): Dish => {
    const meal: Meal = { recipe: id, servings: ask.servings, swaps: [] };
    const all = engine.ingredientsOf(meal).filter((i) => !ask.atHome.includes(i.product));
    const has = (x: string) => all.some((i) => i.product === x);
    const veg = halPart(Object.fromEntries(all.filter((i) => !engine.hasPrice(i.product)).map((i) => [i.product, i.amount])), hal);
    return {
      id,
      kind: MEAT.some(has) ? 'et' : PULSES.some(has) ? 'bakliyat' : 'diger',
      soup: engine.recipes[id].name.toLocaleLowerCase('tr').includes('çorba'),
      stars: STARS.filter(has),
      needs: all.filter((i) => engine.hasPrice(i.product)).map((i) => [i.product, i.amount]),
      hal: veg.total,
      complete: !veg.missing.length,
    };
  };

  const kept = keep.flatMap((id) => (id ? [dish(id)] : []));
  const pool = Object.values(engine.recipes)
    .filter((r) => r.main && r.suggest && !keep.includes(r.id) && (ask.allow?.({ recipe: r.id, servings: ask.servings, swaps: [] }) ?? true))
    .map((r) => dish(r.id))
    .filter((d) => d.complete);

  /** Ortak paketler bir kez sayılır. engine.planCost'un hızlısı: o ikinci siparişi de deneyip daha ucuzunu bulabilir */
  const index = [...new Set([...kept, ...pool].flatMap((d) => d.needs.map(([p]) => p)))];
  const packs = index.map((p) => products[p].pack);
  const prices = markets.map((_, m) => index.map((p) => products[p].prices[m]));
  const amounts = new Map([...kept, ...pool].map((d) => [d, d.needs.map(([p, n]) => [index.indexOf(p), n] as const)]));
  const need = new Float64Array(index.length);
  const cost = (menu: Dish[]) => {
    need.fill(0);
    for (const list of [kept, menu]) for (const d of list) for (const [i, n] of amounts.get(d)!) need[i] += n;
    let best = Infinity;
    for (let i = 0; i < need.length; i++) if (need[i]) need[i] = Math.ceil(need[i] / packs[i] - EPS);
    for (let m = 0; m < markets.length; m++) {
      let sum = 0;
      let extra = 0;
      for (let i = 0; i < need.length; i++) {
        if (!need[i]) continue;
        const price = prices[m][i];
        if (price == null) extra += NO_ORDER;
        else sum += price * need[i];
      }
      sum = Math.round(sum * 100) / 100;
      if (ask.delivery) {
        let fee = NO_ORDER;
        for (const x of markets[m].delivery) if (sum >= x.min) fee = Math.min(fee, x.freeOver && sum >= x.freeOver ? 0 : x.fee);
        extra += fee + markets[m].extraFee;
      }
      best = Math.min(best, sum + extra);
    }
    return Math.round(best * 100) / 100;
  };
  /** Çeşit cezası: 0 en dengeli hafta */
  const dull = (menu: Dish[]) => {
    const all = [...kept, ...menu];
    const count = (f: (d: Dish) => boolean) => all.filter(f).length;
    return (
      3 * (Object.keys(BALANCE) as Kind[]).reduce((t, k) => t + outside(count((d) => d.kind === k), BALANCE[k]), 0) +
      2 * Math.max(0, count((d) => d.soup) - 1) +
      2 * STARS.reduce((t, s) => t + Math.max(0, count((d) => d.stars.includes(s)) - 1), 0) +
      menu.reduce((t, d) => t + (ask.shown?.[d.id] ?? 0), 0)
    );
  };

  type Rank = number[];
  const less = (a: Rank, b: Rank) => {
    const i = a.findIndex((x, j) => Math.abs(x - b[j]) > EPS);
    return i >= 0 && a[i] < b[i];
  };
  /** Bir yemeği değiştirerek daha iyisi kalmayana kadar iyileştirir */
  const improve = (start: Dish[], rank: (m: Dish[]) => Rank) => {
    let menu = start;
    let now = rank(menu);
    for (let again = true; again; ) {
      again = false;
      for (let i = 0; i < menu.length; i++) {
        for (const d of pool) {
          if (menu.includes(d)) continue;
          const next = menu.map((x, j) => (j === i ? d : x));
          const r = rank(next);
          if (less(r, now)) [menu, now, again] = [next, r, true];
        }
      }
    }
    return { menu, rank: now };
  };
  const leads = [...pool].sort((a, b) => cost([a]) - cost([b])).slice(0, 12);
  /** Tek başına en ucuz yemeklerden başlayıp en ucuzunu ekleyerek `n` yemek toplar */
  const starts = (n: number) =>
    leads.map((first) => {
      const menu = [first];
      while (menu.length < n) {
        const rest = pool.filter((d) => !menu.includes(d)).map((d) => ({ d, c: cost([...menu, d]) }));
        menu.push(rest.reduce((a, b) => (b.c < a.c ? b : a)).d);
      }
      return menu;
    });
  const best = (from: Dish[][], rank: (m: Dish[]) => Rank) =>
    from.map((m) => improve(m, rank)).reduce((a, b) => (less(b.rank, a.rank) ? b : a)).menu;

  const cheapest = (n: number) => best(starts(n), (m) => [cost(m)]);
  const room = WEEK - kept.length;
  const most = Math.min(room, pool.length);
  let weekFrom: number | null = null;
  let menu: Dish[] = [];
  for (let n = most; n > 0; n--) {
    const cheap = cheapest(n);
    if (n === room && cost(cheap) < NO_ORDER) weekFrom = cost(cheap);
    if (cost(cheap) > ask.budget + EPS) continue;
    // En ucuzu sığıyor: bütçeyi aşmadan çeşidi artır, eşitlikte sebzesiyle birlikte ucuz olanı seç
    menu = best([cheap, ...starts(n)], (m) => {
      const c = cost(m);
      return [Math.max(0, c - ask.budget), dull(m), c + m.reduce((t, d) => t + d.hal, 0)];
    });
    break;
  }

  /** Aynı tür arka arkaya gelmesin: önce en çok kalan türden seç */
  const days = [...keep];
  let left = menu;
  days.forEach((id, d) => {
    if (id || !left.length) return;
    const before = days[d - 1] ? dish(days[d - 1]!).kind : null;
    const count = (k: Kind) => left.filter((x) => x.kind === k).length;
    const next = [...left].sort((a, b) => Number(a.kind === before) - Number(b.kind === before) || count(b.kind) - count(a.kind))[0];
    days[d] = next.id;
    left = left.filter((x) => x !== next);
  });
  return { days, filled: kept.length + menu.length, weekFrom, choices: pool.length + kept.length };
}
