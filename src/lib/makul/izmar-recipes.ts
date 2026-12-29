import { clampServings } from './engine.ts';
import type { IzmarItem, IzmarLine } from './izmar.ts';
import type { Recipe } from './types.ts';

/*
 * Tarif malzemesini İZMAR listesindeki ürüne bağlar. Listede barkod ve reyon yok, eşleşme ada bakar.
 * Yanlış ürün yanlış fiyat demektir: kural dar tutulur, karşılığı bulunmayan malzeme "listede yok" görünür.
 */
interface Rule {
  is: RegExp;
  not?: RegExp;
  /** Kabul edilen paket boyu: birim, en az, en çok */
  size: ['kg' | 'L' | 'adet', number, number];
  /** Yalnızca tartıyla satılan ürün */
  weighed?: true;
  /** Malzeme tane ile sayılır, ürünün gramajı yalnızca boyunu denetler */
  each?: true;
}
const kg = (is: RegExp, not?: RegExp, min = 0.4, max = 5): Rule => ({ is, not, size: ['kg', min, max] });
/** Taze ürün: adında başka söz olmayan tartılı ürün. "Domatesli makarna" domates değildir */
const fresh = (name: string): Rule => ({ is: new RegExp(`^(${name})( kg)?$`), size: ['kg', 0, 1], weighed: true });

const RULES: Record<string, Rule> = {
  barbunya: kg(/\bbarbunya\b/, /konserve|pilaki|haslanmis/),
  biber: fresh('sivri biber|yesil biber'),
  bulgur: kg(/\bbulgur\b/, /karabugday|siyez|salata/),
  but: { is: /\b(tavuk|pilic) (but|baget)\b/, not: /sos|marine|doner/, size: ['kg', 0, 3] },
  domates: fresh('domates|salkim domates'),
  ekmek: { is: /\bekmek\b/, not: /galeta|tost|lavas|pide|hamburger|yufka|sos|gluten|kepek|cavdar|karakilcik|bugday|sandvic|kizarmis/, size: ['kg', 0.18, 0.35], each: true },
  fasulye: kg(/\bkuru fasulye\b/, /konserve|haslanmis/),
  gogus: { is: /\b(tavuk|pilic) (gogus|bonfile)\b/, not: /sos|marine|doner|fume|dilim/, size: ['kg', 0, 3] },
  havuc: fresh('havuc'),
  irmik: kg(/\birmik\b/, /helva|tatli/),
  ispanak: fresh('ispanak'),
  kabak: fresh('kabak|sakiz kabagi'),
  karnabahar: fresh('karnabahar'),
  kiyma: { is: /\bdana kiyma/, not: /kofte|sucuk/, size: ['kg', 0, 2] },
  kmercimek: kg(/\bkirmizi mercimek\b/, /corba/),
  kusbasi: { is: /\bdana kusbasi/, size: ['kg', 0, 2] },
  lahana: fresh('lahana|beyaz lahana'),
  limon: fresh('limon'),
  makarna: kg(/\bmakarna\b/, /\bev\b|gluten|cocuk|domates|ispanak|biber|pancar|zerdecal|sehriye|havuc|sebze|sos/, 0.3, 1),
  mantar: fresh('mantar|kultur mantari'),
  maydanoz: fresh('maydanoz'),
  nohut: kg(/\bnohut\b/, /\bunu|kraker|konserve|haslanmis/),
  patates: fresh('patates'),
  patlican: fresh('patlican|kemer patlican|bostan patlican'),
  peynir: { is: /\bbeyaz peynir/, not: /kirik|feta|light|laktozsuz/, size: ['kg', 0, 1] },
  pirasa: fresh('pirasa'),
  pirinc: kg(/\bpirinc\b/, /\bunu|kirik|patla|sutu|gofret/),
  pul: kg(/\bpul biber\b/, undefined, 0.05, 1),
  salatalik: fresh('salatalik'),
  salca: kg(/\bsalca(si)? domates\b|\bdomates salca(si)?\b/, /sos/),
  sarimsak: fresh('sarimsak|kuru sarimsak'),
  sehriye: kg(/\btel sehriye\b|\bsehriye tel\b/, undefined, 0.3, 1),
  seker: kg(/\btoz seker\b/, /pudra|vanilin/),
  sogan: fresh('sogan|kuru sogan'),
  soya: { is: /\bsoya sosu?\b/, not: /wok|noodle|tatli|teriyaki/, size: ['L', 0.1, 1] },
  sut: {
    is: /\bsut(u)?\b/,
    not: /laktoz|cikolata|cilek|muz|kakao|kido|protein|badem|yulaf|vanilya|ayran|yagsiz|\bari\b|kahve|hindistan|soya|pirinc|kefir|yogurt|krema|misir/,
    size: ['L', 0.5, 5],
  },
  tereyag: kg(/\btereyagi?\b/, /aroma|margarin/, 0.1, 1),
  tfasulye: fresh('taze fasulye'),
  tuz: kg(/\btuzu?\b/, /bulasik|limon|makine|sivi|lor|cekirde|leblebi|fistik|banyo/, 0.4, 1.5),
  un: kg(/\bun\b|\bbugday unu\b/, /gluten|\btam\b|misir|galeta|pirinc|karisim|karabugday|ekmek|siyez/, 0.5),
  yag: { is: /\baycicek yagi\b/, size: ['L', 0.5, 5] },
  ymercimek: kg(/\byesil mercimek\b/, /corba|konserve/),
  yogurt: kg(/\byogurt\b/, /suzme|lays|cips|meyve|cilek|aroma|laktoz|yesillik/, 0.4, 3),
  yumurta: { is: /yumurta/, not: /makarna|tagliatelle|eriste|bildircin/, size: ['adet', 6, 30] },
  zeytinyagi: { is: /\bzeytinyagi\b/, not: /sabun/, size: ['L', 0.5, 5] },
};

const words = (x: IzmarItem) => x.key.replace(/[^a-z0-9]+/g, ' ').trim();

/** Her malzeme için listedeki bütün uygun ürünler */
export function izmarStaples(items: IzmarItem[]): Record<string, IzmarItem[]> {
  const named = items.map((x) => [x, words(x)] as const);
  return Object.fromEntries(
    Object.entries(RULES).map(([id, r]) => [
      id,
      named.filter(([x, w]) => {
        if (!x.size || r.not?.test(w) || !r.is.test(w) || (r.weighed && !x.weighed)) return false;
        const [unit, min, max] = r.size;
        return x.size.unit === unit && x.size.amount >= min && x.size.amount <= max;
      }).map(([x]) => x),
    ]),
  );
}

export interface IzmarDish {
  lines: IzmarLine[];
  /** Listede karşılığı bulunmayan malzemeler */
  missing: string[];
}

/** Yemeğin malzemeleri, gereken miktarı en ucuza getiren paketlerle */
export function izmarDish(recipe: Recipe, servings: number, staples: Record<string, IzmarItem[]>): IzmarDish {
  const out: IzmarDish = { lines: [], missing: [] };
  for (const [id, four] of Object.entries(recipe.ingredients)) {
    const need = (four * clampServings(servings)) / 4;
    const each = RULES[id]?.each;
    const options = (staples[id] ?? []).map((item) => {
      const step = each ? 1 : item.size!.amount;
      const count = Math.max(1, Math.ceil(need / step - 1e-6));
      return { item, step, count, cost: count * (item.weighed ? item.price * item.size!.amount : item.price) };
    });
    const best = options.sort((a, b) => a.cost - b.cost || b.step * b.count - a.step * a.count)[0];
    if (!best) {
      out.missing.push(id);
      continue;
    }
    // Ekmek tane ile sayılır: 1,5 ekmek gerekiyorsa gramajının 1,5 katı kullanılır
    const grams = each ? need * best.item.size!.amount : need;
    // Yarım yumurta kullanılmaz, tarif sayfasındaki gibi yukarı yuvarlanır
    const used = best.item.size!.unit === 'adet' ? Math.ceil(grams - 1e-6) : Math.max(1, Math.round(grams * 1000));
    out.lines.push({ item: best.item, count: best.count, used, from: id });
  }
  return out;
}
