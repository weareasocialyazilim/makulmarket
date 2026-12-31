import { inTime, type CartLine, type Catalog, type DeliveryOption, type Market, type Meal, type Plan, type Recipe, type Swaps, type When } from './types.ts';

export const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
export const MAX_SERVINGS = 12;

export interface DeliveryQuote {
  index: number;
  option: DeliveryOption;
  ok: boolean;
  fee: number;
  /** Minimum sepete kalan tutar */
  short: number;
}

export interface Order {
  market: number;
  items: CartLine[];
  subtotal: number;
  ok: boolean;
  fee: number;
  extraFee: number;
  /** null: mağazadan alınacak */
  delivery: DeliveryQuote | null;
  options: DeliveryQuote[];
  total: number;
}

/** no-time: teslimat kuralı biliniyor ama istenen zamanda getirmiyor */
export type QuoteStatus = 'ok' | 'incomplete' | 'below-min' | 'no-time' | 'no-delivery';

export interface MarketQuote extends Order {
  info: Market;
  missing: CartLine[];
  /** Eksik ürünlerin tamamlandığı ikinci sipariş */
  rest: Order | null;
  /** Eksikler dahil karşılaştırma tutarı */
  comparable: number;
  status: QuoteStatus;
}

export interface SplitQuote {
  orders: [Order, Order];
  total: number;
}

export interface QuoteOptions {
  delivery: boolean;
  /** Market sırasına göre seçilen teslimat seçeneği */
  picked?: Record<number, number>;
  /** Yalnızca bu zamana uyan teslimatlar sayılır */
  when?: When;
}

/** Otomatik önerilerden elenecek yemekler için süzgeç */
export type Allow = (meal: Meal) => boolean;

const EPS = 1e-6;
const STATUS_ORDER: Record<QuoteStatus, number> = { ok: 0, incomplete: 1, 'below-min': 2, 'no-time': 3, 'no-delivery': 4 };

export const clampServings = (n: number) => Math.min(MAX_SERVINGS, Math.max(1, Math.round(n) || 1));

const NORMALIZE: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const normalize = (s: string) =>
  s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => NORMALIZE[c]);

/** Tutarı kuruşa yuvarlar: kayan nokta hatası minimum sepet sınırını kaçırmasın */
const kurus = (tl: number) => Math.round(tl * 100) / 100;

const NUMBER_WORDS: Record<string, number> = {
  bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10,
};

export type Engine = ReturnType<typeof createEngine>;

/** Yemek adı olmayan sözcükler: sayı, kişi ve istek kalıpları */
const FILLER =
  /^(\d+|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|kisi\w*|porsiyon\w*|icin|istiyor\w*|isti?yom|yapa\w*|yapmak|pisir\w*|yemek|yiyelim|canim|cekti|bugun|yarin|aksam\w*|bana|bize|bu|lutfen|biraz|yaninda|sonra|de|da)[.!?]*$/;

export function createEngine(catalog: Catalog, recipes: Record<string, Recipe>, swapTable: Swaps) {
  const { markets, products } = catalog;

  const lowest = (product: string) => {
    const known = products[product].prices.filter((x): x is number => x != null);
    return known.length ? Math.min(...known) : 0;
  };

  /** Hiçbir markette fiyatı bilinmeyen ürün. Maliyeti sıfır sanılmasın */
  const hasPrice = (product: string) => products[product].prices.some((x) => x != null);

  const dishOf = (meal: Meal): { name: string; ingredients: Record<string, number> } => meal.own ?? recipes[meal.recipe];

  const ingredientsOf = (meal: Meal) =>
    Object.entries(dishOf(meal).ingredients).map(([product, base]) => {
      const amount = (base * meal.servings) / 4;
      const swap = meal.swaps.includes(product) ? swapTable[product] : undefined;
      return swap
        ? { product: swap.to, amount: amount * swap.ratio, insteadOf: product as string | null }
        : { product, amount, insteadOf: null as string | null };
    });

  /** Bütün malzemelerinin fiyatı biliniyor mu? Bilinmiyorsa maliyeti olduğundan ucuz çıkar, önerilmez */
  const isPriced = (meal: Meal) => ingredientsOf(meal).every((i) => hasPrice(i.product));

  /** Kişi başı maliyet: yemekte kullanılan miktarın en ucuz fiyatlarla karşılığı */
  const costPerPerson = (meal: Meal) =>
    ingredientsOf(meal).reduce((t, i) => t + (i.amount / products[i.product].pack) * lowest(i.product), 0) /
    meal.servings;

  const planMeals = (plan: Pick<Plan, 'days' | 'servings' | 'swaps'>): Meal[] =>
    plan.days.flatMap((recipe) => (recipe ? [{ recipe, servings: plan.servings, swaps: plan.swaps }] : []));

  /** Yemeklerin ortak malzemelerini toplar, pakete yuvarlar ve elle eklenenleri katar */
  function buildCart(meals: Meal[], extra: Record<string, number>, atHome: string[]): CartLine[] {
    const need: Record<string, number> = {};
    const why: Record<string, Set<string>> = {};
    for (const meal of meals) {
      for (const i of ingredientsOf(meal)) {
        need[i.product] = (need[i.product] || 0) + i.amount;
        (why[i.product] ??= new Set()).add(dishOf(meal).name);
      }
    }
    const lines: CartLine[] = [];
    for (const product of Object.keys(products)) {
      const needed =
        need[product] && !atHome.includes(product) ? Math.ceil(need[product] / products[product].pack - EPS) : 0;
      const count = Math.max(0, needed + (extra[product] || 0));
      if (count) lines.push({ product, count, for: [...(why[product] ?? [])] });
    }
    return lines;
  }

  function order(market: number, items: CartLine[], o: QuoteOptions, pick?: number): Order {
    const subtotal = kurus(items.reduce((t, x) => t + (products[x.product].prices[market] ?? 0) * x.count, 0));
    const base = { market, items, subtotal };
    if (!o.delivery) return { ...base, ok: true, fee: 0, extraFee: 0, delivery: null, options: [], total: subtotal };

    const info = markets[market];
    const options = info.delivery.map((option, index) => ({
      index,
      option,
      ok: subtotal >= option.min,
      fee: option.freeOver && subtotal >= option.freeOver ? 0 : option.fee,
      short: Math.max(0, option.min - subtotal),
    })).filter((x) => inTime(x.option, o.when));
    const usable = options.filter((x) => x.ok).sort((a, b) => a.fee - b.fee);
    const delivery =
      usable.find((x) => x.index === pick) ?? usable[0] ?? [...options].sort((a, b) => a.short - b.short)[0];
    // Teslimat kuralı bilinmiyorsa ücretsiz saymak yerine siparişi kapat
    if (!delivery) return { ...base, ok: false, fee: 0, extraFee: 0, delivery: null, options, total: subtotal };
    return {
      ...base,
      ok: delivery.ok,
      fee: delivery.fee,
      extraFee: info.extraFee,
      delivery,
      options,
      total: kurus(subtotal + delivery.fee + info.extraFee),
    };
  }

  /** Her market için ürün, teslimat, ek ücret ve eksikler dahil toplam. En uygunu başta */
  function quote(all: CartLine[], o: QuoteOptions): MarketQuote[] {
    const cart = all.filter((x) => hasPrice(x.product));
    const has = (x: CartLine, m: number) => products[x.product].prices[m] != null;
    return markets
      .map((info, m): MarketQuote => {
        const missing = cart.filter((x) => !has(x, m));
        const main = order(m, cart.filter((x) => has(x, m)), o, o.picked?.[m]);
        const rest = missing.length
          ? (markets
              .map((_, j) => j)
              .filter((j) => j !== m && missing.every((x) => has(x, j)))
              .map((j) => order(j, missing, o))
              .filter((x) => x.ok)
              .sort((a, b) => a.total - b.total)[0] ?? null)
          : null;
        const gap = rest ? rest.total : missing.reduce((t, x) => t + lowest(x.product) * x.count, 0);
        const status: QuoteStatus =
          !main.ok || !main.items.length ? (!o.delivery || main.delivery ? 'below-min' : info.delivery.length ? 'no-time' : 'no-delivery') : missing.length && !rest ? 'incomplete' : 'ok';
        return { ...main, info, missing, rest, comparable: kurus(main.total + gap), status };
      })
      .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.comparable - b.comparable);
  }

  /** Sepeti iki markete böler. İki sipariş de kendi minimumunu geçmeli, iki teslimat da sayılır */
  function split(all: CartLine[], o: QuoteOptions): SplitQuote | null {
    const cart = all.filter((x) => hasPrice(x.product));
    let best: SplitQuote | null = null;
    const price = (x: CartLine, m: number) => products[x.product].prices[m];

    for (let i = 0; i < markets.length; i++) {
      for (let j = i + 1; j < markets.length; j++) {
        if (cart.some((x) => price(x, i) == null && price(x, j) == null)) continue;
        const cheaper = (x: CartLine) => {
          const a = price(x, i);
          const b = price(x, j);
          return a == null ? j : b == null ? i : a <= b ? i : j;
        };
        // Ürünleri ucuz olduğu markete koy, sonra minimum ve ücretsiz teslimat sınırlarına tamamlamayı dene
        const targets: [number, number][] = [
          [0, 0],
          ...(o.delivery
            ? [
                ...markets[i].delivery.flatMap((d): [number, number][] => [[d.min, 0], [d.freeOver, 0]]),
                ...markets[j].delivery.flatMap((d): [number, number][] => [[0, d.min], [0, d.freeOver]]),
              ]
            : []),
        ];
        for (const [ti, tj] of targets) {
          const at = new Map(cart.map((x) => [x, cheaper(x)]));
          for (const [to, from, target] of [[i, j, ti], [j, i, tj]]) {
            let sum = cart.reduce((t, x) => t + (at.get(x) === to ? price(x, to)! * x.count : 0), 0);
            const movable = cart
              .filter((x) => at.get(x) === from && price(x, to) != null)
              .sort((a, b) => price(a, to)! / price(a, from)! - price(b, to)! / price(b, from)!);
            for (const x of movable) {
              if (kurus(sum) >= target) break;
              at.set(x, to);
              sum += price(x, to)! * x.count;
            }
          }
          const a = cart.filter((x) => at.get(x) === i);
          const b = cart.filter((x) => at.get(x) === j);
          if (!a.length || !b.length) continue;
          const oa = order(i, a, o);
          const ob = order(j, b, o);
          if (oa.ok && ob.ok && (!best || oa.total + ob.total < best.total)) {
            best = { orders: [oa, ob], total: kurus(oa.total + ob.total) };
          }
        }
      }
    }
    return best;
  }

  /** Sepetin tamamı için ödenecek en düşük tutar. Tek market yetmiyorsa iki markete bölünmüş siparişe bakar; o da yoksa null */
  function bestTotal(cart: CartLine[], o: QuoteOptions, quotes = quote(cart, o)): { total: number; split: SplitQuote | null } | null {
    if (quotes[0]?.status === 'ok') return { total: quotes[0].comparable, split: null };
    const two = cart.length ? split(cart, o) : null;
    return two && { total: two.total, split: two };
  }

  const canSuggest = (meal: Meal, allow: Allow) => isPriced(meal) && allow(meal);

  const planCost = (plan: Pick<Plan, 'days' | 'servings' | 'swaps'>, atHome: string[], o: QuoteOptions) => {
    const cart = buildCart(planMeals(plan), {}, atHome);
    if (!cart.length) return 0;
    const quotes = quote(cart, o);
    return bestTotal(cart, o, quotes)?.total ?? quotes[0].comparable;
  };

  /** Önce pahalı malzemeyi, yetmezse yemeği ucuzuyla değiştirerek planı bütçeye yaklaştırır */
  function fitBudget(plan: Plan, atHome: string[], o: QuoteOptions, allow: Allow = () => true): Plan {
    let days = [...plan.days];
    let swaps = [...plan.swaps];
    let cost = planCost(plan, atHome, o);
    const changes: { text: string; saved: number }[] = [];
    type Move = { days: (string | null)[]; swaps: string[]; text: string; cost: number };

    const take = (moves: Move[]) => {
      const better = moves.filter((m) => cost - m.cost > 0.5);
      if (!better.length) return false;
      // Bütçeye sığanların en az kısanını, yoksa en çok düşüreni seç
      const pick =
        better.filter((m) => m.cost <= plan.budget).sort((a, b) => b.cost - a.cost)[0] ??
        better.sort((a, b) => a.cost - b.cost)[0];
      changes.push({ text: pick.text, saved: cost - pick.cost });
      ({ days, swaps, cost } = pick);
      return true;
    };
    const swapMoves = (): Move[] =>
      Object.keys(swapTable)
        .filter((p) => swapTable[p].reason === 'budget' && !swaps.includes(p) && !atHome.includes(p) && hasPrice(swapTable[p].to) && days.some((r) => r && recipes[r].ingredients[p]))
        .map((p) => {
          const next = [...swaps, p];
          return {
            days,
            swaps: next,
            text: `${products[p].name} yerine ${products[swapTable[p].to].name.toLocaleLowerCase('tr')}`,
            cost: planCost({ ...plan, days, swaps: next }, atHome, o),
          };
        });
    const dishMoves = (): Move[] =>
      days.flatMap((r, d) =>
        r
          ? Object.values(recipes)
              .filter((x) => x.main && x.suggest && !days.includes(x.id) && canSuggest({ recipe: x.id, servings: plan.servings, swaps }, allow))
              .map((x) => {
                const next = [...days];
                next[d] = x.id;
                return {
                  days: next,
                  swaps,
                  text: `${DAYS[d]}: ${recipes[r].name} yerine ${x.name}`,
                  cost: planCost({ ...plan, days: next, swaps }, atHome, o),
                };
              })
          : [],
      );

    while (cost > plan.budget && take(swapMoves()));
    while (cost > plan.budget && changes.length < 12 && take(dishMoves()));
    return {
      ...plan,
      days,
      swaps,
      log: { days: plan.days, swaps: plan.swaps, changes, short: Math.max(0, cost - plan.budget) },
    };
  }

  /** Boş günleri, haftanın toplamını en az artıran yemeklerle doldurur */
  function fillEmptyDays(plan: Plan, atHome: string[], o: QuoteOptions, allow: Allow = () => true): Plan {
    const days = [...plan.days];
    days.forEach((r, d) => {
      if (r) return;
      const best = Object.values(recipes)
        .filter((x) => x.main && x.suggest && !days.includes(x.id) && canSuggest({ recipe: x.id, servings: plan.servings, swaps: plan.swaps }, allow))
        .map((x) => {
          const next = [...days];
          next[d] = x.id;
          return { id: x.id, cost: planCost({ ...plan, days: next }, atHome, o) };
        })
        .sort((a, b) => a.cost - b.cost)[0];
      if (best) days[d] = best.id;
    });
    return { ...plan, days, log: null };
  }

  const aliasList = Object.values(recipes)
    .flatMap((r) => r.aliases.map((alias) => ({ alias, id: r.id })))
    .sort((a, b) => b.alias.length - a.alias.length);

  /** "4 kişilik karnıyarık ve pilav" gibi bir cümleden yemekleri ve kişi sayısını çıkarır */
  function parseDishes(text: string): { servings: number | null; recipes: string[] } {
    let t = ` ${normalize(text).replace(/[^a-z0-9]+/g, ' ')} `;
    const m =
      t.match(/ (\d+|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on) (?:kisi|porsiyon)/) ?? t.match(/ (\d+) /);
    const servings = m ? clampServings(Number(m[1]) || NUMBER_WORDS[m[1]] || 4) : null;
    const hits: { id: string; at: number }[] = [];
    for (const { alias, id } of aliasList) {
      const at = t.indexOf(` ${alias}`);
      if (at < 0) continue;
      // Eşleşen yeri aynı uzunlukta doldur ki sıralama bozulmasın
      t = t.replace(new RegExp(` ${alias}[a-z]*`), (s) => ` ${'#'.repeat(s.length - 1)}`);
      if (!hits.some((h) => h.id === id)) hits.push({ id, at });
    }
    return { servings, recipes: hits.sort((a, b) => a.at - b.at).map((h) => h.id) };
  }

  /** Cümlede geçip tanınmayan yemekler. Sessizce atlanmasın diye kullanıcıya gösterilir. */
  function unknownDishes(text: string): string[] {
    const known = parseDishes(text).recipes.map((id) => ` ${normalize(recipes[id].name)} `).join('');
    return text
      .split(/[,;+\n]|\s(?:ve|ile|bir de)\s/i)
      .filter((part) => !parseDishes(part).recipes.length)
      .map((part) => part.trim().split(/\s+/).filter((w) => w && !FILLER.test(normalize(w))).join(' '))
      .filter((part) => part && !known.includes(` ${normalize(part)} `));
  }

  return {
    catalog, recipes, swapTable, lowest, hasPrice, isPriced, dishOf, ingredientsOf, costPerPerson, planMeals,
    buildCart, order, quote, split, bestTotal, planCost, fitBudget, fillEmptyDays, parseDishes, unknownDishes,
  };
}
