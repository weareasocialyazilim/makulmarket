import { halPrices, type HalFile, type HalPrices } from './hal.ts';
import { izmarItems, type IzmarItem } from './izmar.ts';
import type { IzmarFile } from './izmar-csv.ts';
import { RULES, izmarStaples } from './izmar-recipes.ts';
import { hash, sizeLabel } from './matching.ts';
import { createShelf, type Shelf } from './shelf.ts';
import type { Catalog, CategoryId, Market, Product } from './types.ts';

/*
 * İzmir seçilince sitenin çalıştığı katalog: tek market (İZMAR) ve belediyenin yayımladığı gerçek fiyatlar.
 * Örnek marketlerle hiçbir ekranda bir araya gelmez. Listede teslimat, stok ve şube bilgisi yoktur.
 */
export const IZMIR = 'İzmir';
export const IZMAR_ID = 'izmar';

/** Sunucunun /api/izmir yanıtı */
export interface IzmirFile extends IzmarFile {
  hal: HalFile;
}

export interface IzmirWorld {
  catalog: Catalog;
  shelf: Shelf;
  updatedAt: string;
  hal: { date: string; prices: HalPrices };
}

const market = (pricedAt?: string): Market => ({
  id: IZMAR_ID, name: 'İZMAR', extraFee: 0, areas: [IZMIR], delivery: [], source: 'İzmir Büyükşehir Belediyesi Açık Veri Portalı', ...(pricedAt && { pricedAt }),
});

/** Listede reyon yok, ada bakılır. İlk uyan kural geçerlidir, bu yüzden sıra önemlidir */
const SHELVES: [CategoryId, RegExp][] = [
  ['ev', /super ikili|ca?m(asir)? ?suyu|yuzey temizlik|yer temizlik|camasir/],
  ['sut', /yumurta\b|yumurtasi/],
  ['bebek', /islak (mendil|havlu)|bebek (bezi|mendil)/],
  ['kisisel', /sabun|\broxy\b|\bgreta\b|kolonya|sampuan|dis macunu|(lavanta|kantaron) yagi/],
  ['ev', /bulasik|deterjan|cama?s?i?r?\.? ?suyu|camasir|yumusatici|temizle|temizlik|kirec|yag cozucu|lavabo|sivi krem|kagit havlu|tuvalet kagidi|pecete|cop (torba|poset)|buzdolabi poset|avm poset|folyo|persil|perwoll|tursil|strec|pisirme kagidi|oda parfumu|sunger|canta|su bardak|biberiye adet|kurdele cicegi|sardunya|sumbul|sukulent|karanfil/],
  ['donuk', /dondurma|\bdonuk\b/],
  ['atistirmalik', /kuruyemis|cookie|\bmood\b|antep karasi|\beti\b|luppo|tadelle|\blays\b|ruffles|doritos|cerezza|\bstix\b|alaska|frigo|kraker|kurabiye|gofret|biskuvi|grissini|cheesecake|supangle|tiramisu|gullac|kadayif|kemalpasa|lokum|\bkek\b|cips|draje|gevrek|granola|ganola/],
  ['icecek', /maden suyu|kizilay|\bkola\b|coca|pepsi|fanta|sprite|fuse ?tea|gazoz|cappy|(?<!kemik )\bsuyu\b|limonata|serbet|\bcay|cayi\b|ihlamur(?! bali)|melisa|papatya|rezene|hibiskus|adacayi|kahve|salep|sicak cocolata|sicak cikolata|\bayran|(badem|yulaf|findik|soya) sutu|damacana|\bsu\b/],
  ['et', /\bet\b|kofte\b|sucuk|doner|kavurma|ton baligi|kemik suyu|sosis|salam\b|pastirma|tavuk\b|pilic|hindi\b|\bdana\b|kiyma|kusbasi/],
  ['temel', /tane sut misir|bugday (un|nisastasi)\b|ekme[kg]|tursu|zeytinyagi|aycicek yagi|salca|ketcap|mayonez|\bsosu?\b|sirke|limon tuzu|nar eksisi|puding|pudra sekeri|konserve/],
  ['sut', /peynir|kasar|sutas|lor\b|labne|cokelek|\bsutu?\b(?!lu)|yogurt|kefir|tereyag|krema|kaymak|yumurta(?!li)|\bzeytin|\bbali?\b|polen|recel|\btahin|pekmez|helva|(fistik|findik) ezmesi|sarelle|surulebilir|kahvalti/],
  ['atistirmalik', /cikolata/],
  ['bakliyat', /nohut(?! unu)|fasulye|barbunya|borulce|mercimek|pirinc(?! unu)|bulgur|makarna|fusilli|penne|tagliatelle|eriste|sehriye|patlayan misir|patlamis misir|tarhana|irmik|bugday(?! (unu|unlu))/],
  ['temel', /\bunu?\b|nisasta|seker|\btuzu?\b|biber|kimyon|sumak|tarcin|kekik|\bnane|defne|biberiye|dereotu|maydanoz|reyhan|mercankosk|corek otu|susam|\bchia|keten|maya\b|karbonat|kabartma|vanilin|kakao|bezelye|garnitur|misir|domates|patlican|ekme[kg]|lavas|yufka|pide|ozu\b|dolma/],
  ['atistirmalik', /badem|ceviz|findik|fistik|leblebi|cekirde[kg]|kayisi|\bdut\b|hurma|incir|kusburnu|uzum|tirebolu|cerez|meyve/],
];
export const shelfOf = (key: string): CategoryId => SHELVES.find(([, is]) => is.test(key))?.[0] ?? 'temel';

const tidy = (key: string) => key.replace(/[^a-z0-9%]+/g, ' ').trim();
const kurus = (x: number) => Math.round((x + 1e-9) * 100) / 100;
/** Sepete bir kez eklenince alınan miktarın fiyatı */
const stepPrice = (x: IzmarItem) => (x.weighed ? kurus(x.price * x.size!.amount) : x.price);

function shelfProducts(items: IzmarItem[], stapleOf: Map<IzmarItem, string>): Product[] {
  const byId = new Map<string, Product>();
  for (const x of items) {
    const id = `z0${hash(tidy(x.key)).padStart(6, '0')}`;
    const p: Product = {
      id, name: x.name, category: shelfOf(tidy(x.key)),
      unit: x.size?.unit ?? 'adet', pack: x.size?.amount ?? 1,
      packLabel: x.weighed ? '' : x.size ? sizeLabel(x.size) : '1 adet',
      prices: [stepPrice(x)], ...(stapleOf.has(x) && { staple: stapleOf.get(x) }),
    };
    // Aynı ad listede iki kez, iki ayrı fiyatla geçebilir: olduğundan ucuz görünmesin
    const same = byId.get(id);
    if (!same || same.prices[0]! < p.prices[0]!) byId.set(id, p);
  }
  return [...byId.values()];
}

/** Temel ürünün İZMAR'daki karşılığı: alışılmış paket kadarını en ucuza veren ürün. Karşılığı yoksa fiyatsız kalır */
function stapleProduct(p: Product, options: IzmarItem[]): Product {
  const each = RULES[p.id]?.each;
  const cost = (x: IzmarItem) => stepPrice(x) * (each ? 1 : Math.max(1, Math.ceil(p.pack / x.size!.amount - 1e-6)));
  // Listede ara sıra belli ki yanlış girilmiş, benzerlerinin üçte birinden ucuz bir fiyat oluyor: sepeti ona göre hesaplama
  const rate = (x: IzmarItem) => x.price / (each ? 1 : x.size!.amount);
  const usual = options.map(rate).sort((a, b) => a - b)[options.length >> 1];
  const best = options.filter((x) => rate(x) * 3 >= usual).sort((a, b) => cost(a) - cost(b) || b.size!.amount - a.size!.amount)[0];
  const base = { id: p.id, name: p.name, category: p.category, unit: p.unit };
  if (!best) return { ...base, pack: p.pack, packLabel: p.packLabel, prices: [null] };
  return {
    ...base,
    pack: each ? 1 : best.size!.amount,
    packLabel: best.weighed ? '' : p.id === 'ekmek' ? '1 adet' : sizeLabel(best.size!),
    prices: [stepPrice(best)],
    titles: [best.name],
  };
}

const catalogOf = (products: Product[], pricedAt?: string): Catalog => ({
  isSample: false, areas: [IZMIR], markets: [market(pricedAt)], products: Object.fromEntries(products.map((p) => [p.id, p])),
});

/** Liste gelene kadar: ürünler var, fiyatlar yok */
export const emptyIzmir = (basics: Product[]) => catalogOf(basics.map((p) => stapleProduct(p, [])));

/** `basics`: tariflerin kullandığı temel ürünler */
export function createIzmir(file: IzmirFile, basics: Product[]): IzmirWorld {
  const items = izmarItems(file.items);
  const staples = izmarStaples(items);
  const stapleOf = new Map(Object.entries(staples).flatMap(([id, list]) => list.map((x) => [x, id] as const)));
  const shelf = shelfProducts(items, stapleOf);
  return {
    catalog: catalogOf([...basics.map((p) => stapleProduct(p, staples[p.id] ?? [])), ...shelf], file.updatedAt),
    shelf: createShelf(shelf, { markets: [market()], areas: [IZMIR] }),
    updatedAt: file.updatedAt,
    hal: { date: file.hal.date, prices: halPrices(file.hal.items) },
  };
}

