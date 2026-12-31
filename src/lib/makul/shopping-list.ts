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
const TENS: Record<string, number> = { on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, yetmis: 70, seksen: 80, doksan: 90 };
const ONES = 'bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz';
/** Sesle söylenen "iki yüz elli gram", "on beş yumurta" gibi sayılar. Tek başına "yüz" ürün adında da geçer ("yüz havlusu") */
const SPOKEN = new RegExp(`(?<![a-z\\d])(?:(?:(${ONES}) )?(yuz)(?: (${Object.keys(TENS).join('|')}))?(?: (${ONES}))?(?= (?:g|gr|gram|ml|cl)(?![a-z]))|(${Object.keys(TENS).join('|')})(?: (${ONES}))?)(?![a-z])`, 'g');
const digits = (line: string) =>
  line.replace(SPOKEN, (_, times, hundred, ten, one, ten2, one2) =>
    String((hundred ? (NUMBERS[times] ?? 1) * 100 : 0) + (TENS[ten ?? ten2] ?? 0) + (NUMBERS[one ?? one2] ?? 0)));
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

/** İki sözcük arasındaki harf farkı; sınırı aşınca saymayı bırakır */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Fotoğraftan okunan metindeki sık karışan işaretleri düzeltir, yazı olmayan satırları atar */
export function tidyPhotoText(text: string): string {
  const unit = 'kg|kilo|gr?|gram|lt?|litre|ml|adet|tane|paket|kutu|demet|şişe|bağ';
  return text
    .split('\n')
    .map((line) =>
      line
        .replace(/^[\s>«»*•·.,:;'"“”~_=+\-–—]+/, '')
        .replace(/(^|\s)[|!Iıl](?=\s|litre)/g, '$11')
        .replace(/(^|\s)(?=[SO\d]*\d)[SO\d]{2,}(?=\s|$)/g, (x) => x.replace(/S/g, '5').replace(/O/g, '0'))
        .replace(new RegExp(`(^|\\s)S(?=\\s?(?:${unit})(?:\\s|$))`, 'g'), '$15')
        // El yazısında "kg" çoğu kez "k9", "£3" ya da "ko" okunur
        .replace(/(\d)\s?[kK£][gGğqo9043âa](?=\s|$)/g, '$1 kg')
        .replace(/(\d)\s?9r(?=\s|$)/g, '$1 gr')
        .trim())
    .filter((line) => (line.match(/\p{L}/gu) ?? []).length >= 2)
    .join('\n');
}

const MAX_PACKS = 60;

export function createListParser(catalog: Catalog) {
  const aliases = Object.entries(ALIASES)
    .filter(([id]) => Object.hasOwn(catalog.products, id))
    .flatMap(([id, words]) => words.split('|').map((word) => ({ id, word, find: new RegExp(`(?<![a-z])${word}${SUFFIX}(?![a-z])`) })))
    .sort((a, b) => b.word.length - a.word.length);

  const clean = (text: string) =>
    ` ${digits(normalize(text)
      .replace(/½/g, ' yarim ')
      .replace(/(\d+)\s*\/\s*(\d+)/g, (_, a, b) => (Number(b) ? String(Math.round((a / b) * 1000) / 1000) : ' '))
      .replace(/%\s*\d+([.,]\d+)?/g, ' ')
      .replace(/(\d)\s*[x×*]\s*(?=\d)/g, '$1 x ')
      .replace(/(\d)(?=[a-z])/g, '$1 ')
      .replace(/['’](?=l[iu])/g, ' ')
      .replace(/(?<!\d)[.,]|[.,](?!\d)|[^a-z0-9.,]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim())
      // "4 numara bebek bezi": boyu anlatan sayı miktar değildir
      .replace(/(?<![\d.,])(\d+) (?:numara|no)(?![a-z])/g, 'numara$1')} `;
  /** Bölünen parçayı kullanıcının kendi harfleriyle yazar: "sogan" değil "soğan" */
  const asWritten = (piece: string, row: string) => {
    const words = new Map(row.split(/\s+/).map((w) => [normalize(w).replace(/[^a-z0-9]/g, ''), w.replace(/[,;.]+$/, '')]));
    return piece.trim().split(' ').map((w) => words.get(w) ?? w).join(' ');
  };

  /** Satırdaki ürünleri bulur, geriye kalan sözcükleri döndürür */
  function match(line: string) {
    let rest = line;
    const found: { id: string; at: number; end: number }[] = [];
    for (const { id, find } of aliases) {
      const m = find.exec(rest);
      if (!m) continue;
      rest = rest.slice(0, m.index) + '#'.repeat(m[0].length) + rest.slice(m.index + m[0].length);
      if (!found.some((f) => f.id === id)) found.push({ id, at: m.index, end: m.index + m[0].length });
    }
    const words = rest.replace(/#+/g, ' ').replace(QUANTITY, ' ').split(' ').filter(Boolean);
    found.sort((a, b) => a.at - b.at);
    return { ids: found.map((f) => f.id), found, extra: words.filter((w) => !HARMLESS.test(w)) };
  }

  /** Yanlış yazılmış ya da yanlış okunmuş sözcüğe en yakın ürün: "domtes", "cimon". Kesin sayılmaz */
  function closest(line: string): string | null {
    const words = line.replace(QUANTITY, ' ').split(' ').filter(Boolean);
    let best: { id: string; d: number } | null = null;
    let tie = false;
    for (const { id, word } of aliases) {
      if (word.length < 5) continue;
      const max = word.length > 8 ? 2 : 1;
      const n = word.split(' ').length;
      for (let i = 0; i + n <= words.length; i++) {
        const d = distance(words.slice(i, i + n).join(' '), word, max);
        if (d > max) continue;
        if (!best || d < best.d) [best, tie] = [{ id, d }, false];
        else if (d === best.d && id !== best.id) tie = true;
      }
    }
    return tie ? null : best?.id ?? null;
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

  /**
   * Tek satıra yazılmış ya da art arda söylenmiş ürünleri böler. Miktar üründen önceyse ("2 kilo domates süt")
   * parça ürünün sonunda, sonraysa ("domates 2 kg") başında biter.
   */
  function pieces(line: string): string[] {
    const { found, extra } = match(line);
    if (found.length < 2 || extra.some((w) => DIFFERENT.test(w))) return [line];
    const quantities = [...line.matchAll(QUANTITY)];
    const first = quantities[0]?.index ?? 0;
    const last = quantities.at(-1);
    const trailing = first > found[0].at && last !== undefined && last.index + last[0].length >= line.trimEnd().length;
    const cuts = trailing ? found.slice(1).map((f) => f.at) : found.slice(0, -1).map((f) => f.end);
    return [0, ...cuts].map((from, i) => ` ${line.slice(from, cuts[i]).trim()} `);
  }

  /** Tanınmayan satırın rafta aranacak hâli: miktarı atılmış ürün adı */
  const searchWords = (text: string) =>
    clean(text).replace(QUANTITY, ' ').split(' ').filter((w) => w && !/^(?:lazim|al|alinacak|biraz|ve|x)$/.test(w)).join(' ').replace(/numara(\d+)/g, '$1 numara');

  function parseShoppingList(text: string): ParsedList {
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
        const near = ids.length ? null : closest(line);
        if (near && !extra.some((w) => DIFFERENT.test(w))) {
          const { count, guessed } = countOf(catalog.products[near], line);
          add({ product: near, count, text: line.trim() === clean(row).trim() ? row : asWritten(line, row), sure: false, guessed });
          continue;
        }
        const shown = line.trim() === clean(row).trim() ? row : asWritten(line, row);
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
  }

  /** Raftan seçilen ürün için satırdaki miktarın paket karşılığı */
  const countFor = (product: Product, text: string) => countOf(product, clean(text));
  return { parseShoppingList, searchWords, countFor };
}
