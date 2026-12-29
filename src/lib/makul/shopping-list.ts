import { normalize } from './engine';
import type { Catalog, Product } from './types';

/*
 * Yazılı alışveriş listesini ürünlere çevirir. Tahmin edilen hiçbir şey sessizce sepete girmez:
 * emin olunmayanlar işaretsiz gösterilir, tanınmayanlar ayrıca söylenir.
 */

/** Ürünlerin listede geçebileceği yazımlar, `normalize` edilmiş hâlde */
const ALIASES: Record<string, string> = {
  patlican: 'patlican', domates: 'domates', biber: 'sivri biber|yesil biber|carliston biber|biber', sogan: 'kuru sogan|sogan',
  patates: 'patates', havuc: 'havuc', ispanak: 'ispanak', pirasa: 'pirasa', salatalik: 'salatalik|hiyar', kabak: 'kabak|sakiz kabagi',
  tfasulye: 'taze fasulye|yesil fasulye', lahana: 'beyaz lahana|lahana', karnabahar: 'karnabahar', mantar: 'kultur mantari|mantar',
  barbunya: 'barbunya', sehriye: 'tel sehriye|sehriye', irmik: 'irmik', limon: 'limon', elma: 'elma',
  maydanoz: 'maydanoz', sarimsak: 'sarimsak|sarmisak', kiyma: 'dana kiyma|kiyma', kusbasi: 'dana kusbasi|kusbasi',
  gogus: 'tavuk gogsu|tavuk gogus|tavuk bonfile', but: 'tavuk budu|tavuk but|tavuk baget', yumurta: 'yumurta', yogurt: 'yogurt', sut: 'sut',
  peynir: 'beyaz peynir', tereyag: 'tereyagi|tereyag', kmercimek: 'kirmizi mercimek', ymercimek: 'yesil mercimek', fasulye: 'kuru fasulye',
  nohut: 'nohut', pirinc: 'pirinc', bulgur: 'bulgur', makarna: 'makarna|spagetti', un: 'bugday unu|un', salca: 'domates salcasi|salca',
  yag: 'aycicek yagi|sivi yag', zeytinyagi: 'zeytinyagi|zeytin yagi', tuz: 'tuz', pul: 'pul biber', cay: 'siyah cay|cay',
  soya: 'soya sosu', seker: 'toz seker|seker', ekmek: 'ekmek', deterjan: 'bulasik deterjani', kagit: 'tuvalet kagidi', sabun: 'sivi sabun',
};
const SUFFIX = '(?:lar|ler|lari|leri|i|u|si|su)?';

/** Tek tane yaklaşık kaç kg. Tartılı ürün taneyle yazılırsa kullanılır */
const PIECE_KG: Record<string, number> = {
  patlican: 0.25, domates: 0.12, biber: 0.03, sogan: 0.12, patates: 0.17, havuc: 0.08, salatalik: 0.12, kabak: 0.2, lahana: 2, karnabahar: 1.2, limon: 0.1, elma: 0.17,
};

const NUMBERS: Record<string, number> = {
  bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yarim: 0.5, ceyrek: 0.25,
};
const MEASURES: Record<string, number> = {
  kg: 1, kilo: 1, kilogram: 1, g: 0.001, gr: 0.001, gram: 0.001, l: 1, lt: 1, litre: 1, ml: 0.001, cl: 0.01,
};
const PIECES = 'adet|tane|bas|demet|dis';
const PACKS = 'paket|kutu|sise|kavanoz|torba|bag|poset';
const NUMBER = `(?:\\d+(?:[.,]\\d+)?|${Object.keys(NUMBERS).join('|')})`;
const QUANTITY = new RegExp(
  `(?<![a-z\\d])(${NUMBER})( bucuk)? ?(${Object.keys(MEASURES).sort((a, b) => b.length - a.length).join('|')}|${PIECES}|${PACKS}|rulo|li|lu)?(?![a-z\\d])`,
  'g',
);

/** Ürünü değiştirmeyen sözcükler. Bunların dışında bir sözcük kalırsa eşleşme kesin sayılmaz */
const HARMLESS = /^(taze|yerli|iri|kucuk|buyuk|orta|boy|olgun|gunluk|tam|yarim|yagli|az|dana|tavuk|kuru|x|adet|tane|paket|kutu|sise|rulo|demet|bas|lazim|al|alinacak|ve|biraz|bir)$/;
/** "Glutensiz makarna" gibi istekler sıradan ürünle karşılanamaz */
const DIFFERENT = /^(?:[a-z]{3,}(?:siz|suz)|vegan|bitkisel|badem|yulaf|soya|hindistan|pirinc)$/;

export interface ListItem {
  product: string;
  /** Paket sayısı */
  count: number;
  /** Kullanıcının yazdığı satır */
  text: string;
  /** false: ürün tam anlaşılmadı, kullanıcı onaylamadan eklenmez */
  sure: boolean;
  /** Miktar yazılmamış ya da çevrilirken tahmin edilmiş */
  guessed: boolean;
}

export interface ParsedList {
  items: ListItem[];
  unknown: string[];
}

const MAX_PACKS = 60;

export function createListParser(catalog: Catalog) {
  const aliases = Object.entries(ALIASES)
    .filter(([id]) => Object.hasOwn(catalog.products, id))
    .flatMap(([id, words]) => words.split('|').map((word) => ({ id, word, find: new RegExp(`(?<![a-z])${word}${SUFFIX}(?![a-z])`) })))
    .sort((a, b) => b.word.length - a.word.length);

  const clean = (text: string) =>
    ` ${normalize(text)
      .replace(/½/g, ' yarim ')
      .replace(/(\d+)\s*\/\s*(\d+)/g, (_, a, b) => (Number(b) ? String(Math.round((a / b) * 1000) / 1000) : ' '))
      .replace(/%\s*\d+([.,]\d+)?/g, ' ')
      .replace(/(\d)\s*[x×*]\s*(?=\d)/g, '$1 x ')
      .replace(/(\d)(?=[a-z])/g, '$1 ')
      .replace(/['’](?=l[iu])/g, ' ')
      .replace(/(?<!\d)[.,]|[.,](?!\d)|[^a-z0-9.,]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()} `;

  /** Satırdaki ürünleri bulur, geriye kalan sözcükleri döndürür */
  function match(line: string) {
    let rest = line;
    const found: { id: string; at: number }[] = [];
    for (const { id, find } of aliases) {
      const m = find.exec(rest);
      if (!m) continue;
      rest = rest.slice(0, m.index) + '#'.repeat(m[0].length) + rest.slice(m.index + m[0].length);
      if (!found.some((f) => f.id === id)) found.push({ id, at: m.index });
    }
    const words = rest.replace(/#+/g, ' ').replace(QUANTITY, ' ').split(' ').filter(Boolean);
    return { ids: found.sort((a, b) => a.at - b.at).map((f) => f.id), extra: words.filter((w) => !HARMLESS.test(w)) };
  }

  function countOf(p: Product, line: string): { count: number; guessed: boolean } {
    let size = 0;
    let times = 1;
    let counted: string | null = null;
    for (const m of line.replace(/ yarim yagli /g, ' ').matchAll(QUANTITY)) {
      const n = (NUMBERS[m[1]] ?? Number(m[1].replace(',', '.'))) + (m[2] ? 0.5 : 0);
      const unit = m[3] ?? '';
      if (unit in MEASURES && !size) size = n * MEASURES[unit];
      else if (unit !== 'rulo') {
        times *= n;
        counted = PACKS.split('|').includes(unit) ? counted ?? 'pack' : 'piece';
      }
    }
    const packs = (amount: number) => Math.ceil(amount / p.pack - 1e-6);
    const weighed = p.unit === 'kg' || p.unit === 'L';
    const done = (count: number, guessed = false) => ({
      count: Math.min(MAX_PACKS, Math.max(1, Math.ceil(count - 1e-6))),
      guessed: guessed || count > MAX_PACKS,
    });
    if (size) return weighed ? done(packs(size * times)) : done(times, true);
    if (counted === 'pack') return done(times, !p.packLabel);
    if (counted) {
      if (!weighed) return done(packs(times));
      if (p.packLabel) return done(times);
      return done(packs(times * (PIECE_KG[p.id] ?? p.pack)), true);
    }
    // Miktar yok: paketliden bir tane, tartılı sebzeden 1 kg, etten 500 g
    return done(p.packLabel ? 1 : packs(p.category === 'et' ? 0.5 : 1), true);
  }

  /** "2 kg domates 1 kg soğan" gibi tek satırları, her parça bir ürün içeriyorsa böler */
  function pieces(line: string): string[] {
    const starts = [...line.matchAll(QUANTITY)].map((m) => m.index);
    if (starts.length < 2) return [line];
    const parts = [line.slice(0, starts[0]), ...starts.map((s, i) => line.slice(s, starts[i + 1]))].filter((x) => x.trim());
    return parts.every((x) => match(` ${x} `).ids.length === 1) ? parts.map((x) => ` ${x.trim()} `) : [line];
  }

  return function parseShoppingList(text: string): ParsedList {
    const items: ListItem[] = [];
    const unknown: string[] = [];
    const add = (item: ListItem) => {
      const same = items.find((x) => x.product === item.product && x.sure === item.sure);
      if (!same) return items.push(item);
      same.count = Math.min(MAX_PACKS, same.count + item.count);
      same.guessed ||= item.guessed;
      same.text += `, ${item.text}`;
    };
    const rows = text
      .slice(0, 5000)
      .split(/[\n;]|,(?!\d)|(?<!\d),|\sve\s/i)
      .map((x) => x.replace(/^\s*(?:[-–•*✓✔☐☑]|\[[ x]?\]|\d+[.)]\s)+\s*/i, '').trim())
      // Başlıklar: "Alışveriş listesi", "Pazar:", "B Market"
      .filter((x) => x && !/:$/.test(x) && !/(?:^|\s)(?:listesi|listem|liste|market)(?:\s*\(.*\))?$/i.test(x) && !/^kalanlar$/i.test(x));

    for (const row of rows) {
      for (const line of pieces(clean(row))) {
        const { ids, extra } = match(line);
        const shown = line.trim() === clean(row).trim() ? row : line.trim();
        if (!ids.length || extra.some((w) => DIFFERENT.test(w))) {
          if (/[a-zçğıöşü]/i.test(row)) unknown.push(shown);
          continue;
        }
        for (const id of ids) {
          const { count, guessed } = countOf(catalog.products[id], line);
          // Birden çok ürün ve tek miktar: miktarın hangisine ait olduğu belli değil
          add({ product: id, count, text: shown, sure: !extra.length, guessed: guessed || (ids.length > 1 && QUANTITY.test(line)) });
          QUANTITY.lastIndex = 0;
        }
      }
    }
    return { items, unknown };
  };
}
