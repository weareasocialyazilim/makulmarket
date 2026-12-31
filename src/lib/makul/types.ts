/** Sepetin ve karşılaştırmanın çalıştığı veri modeli. Fiyat kaynağı değişse de bu yapı değişmez. */

export const CATEGORIES = [
  ['sebze', 'Sebze ve meyve'],
  ['et', 'Et, tavuk ve balık'],
  ['sut', 'Süt ve kahvaltı'],
  ['bakliyat', 'Bakliyat ve makarna'],
  ['temel', 'Temel gıda'],
  ['atistirmalik', 'Atıştırmalık'],
  ['icecek', 'İçecek'],
  ['donuk', 'Dondurulmuş'],
  ['ev', 'Ev ve temizlik'],
  ['kisisel', 'Kişisel bakım'],
  ['bebek', 'Bebek'],
  ['evcil', 'Evcil hayvan'],
] as const;
export type CategoryId = (typeof CATEGORIES)[number][0];
export const isCategory = (x: unknown): x is CategoryId => CATEGORIES.some(([id]) => id === x);
/** Yenilip içilen reyonlar: yalnızca bunlarda alerjen bilgisi aranır */
export const isFood = (c: CategoryId) => !['ev', 'kisisel', 'evcil'].includes(c);

/** Alışveriş ne zaman gelsin? */
export type When = 'any' | 'now' | 'slot';
export const isWhen = (x: unknown): x is When => x === 'any' || x === 'now' || x === 'slot';

export interface DeliveryOption {
  name: string;
  /** now: sipariş verince yola çıkar. slot: gün ve saat seçilir. Boşsa ikisi de değil ya da bilinmiyor */
  kind?: 'now' | 'slot';
  /** Tahmini teslimat zamanı, ekranda olduğu gibi gösterilir */
  time: string;
  /** Sipariş için gereken en az ürün tutarı */
  min: number;
  fee: number;
  /** Bu tutarın üstünde teslimat ücretsiz. 0: ücretsiz sınırı yok */
  freeOver: number;
  /** Bu kuralın geçerli olduğu teslimat bölgeleri. Yoksa marketin her yerinde geçerlidir */
  areas?: string[];
}

export const inTime = (d: DeliveryOption, when: When = 'any') => when === 'any' || d.kind === when;

export interface Market {
  id: string;
  name: string;
  /** Marketin kendi sitesi */
  url?: string;
  /** Poşet ve hizmet bedeli gibi sipariş başına ek ücretler */
  extraFee: number;
  /** Boşsa teslimat kuralı bilinmiyor */
  delivery: DeliveryOption[];
  /** Fiyatların geçerli olduğu bölgeler. Bölge dışındaki kullanıcıya bu market gösterilmez */
  areas: string[];
  /** Gerçek veride fiyatın kaynağı ve tarihi (ISO 8601) */
  source?: string;
  pricedAt?: string;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  unit: 'kg' | 'L' | 'adet' | 'demet' | 'baş' | 'paket';
  /** Bir satın alma biriminin miktarı, `unit` cinsinden */
  pack: number;
  /** Paket etiketi. Boşsa ürün tartıyla satılır */
  packLabel: string;
  /** `Catalog.markets` ile aynı sırada paket fiyatları. null: o markette yok ya da fiyatı bilinmiyor */
  prices: (number | null)[];
  /** Fiyatın ait olduğu ürünün marketteki tam adı, `prices` ile aynı sırada */
  titles?: (string | null)[];
  /** Ürünün marketteki sayfası, `prices` ile aynı sırada */
  links?: (string | null)[];
  /** Markalı ürünlerde dolu. Boşsa "en ucuz marka" anlamına gelen temel üründür */
  brand?: string;
  /** Bu markalı ürün hangi temel ürünün yerine geçer */
  staple?: string;
}

export interface Catalog {
  /** true ise fiyatlar uydurmadır ve sitede örnek uyarısı görünür */
  isSample: boolean;
  /** Kullanıcının seçebileceği teslimat bölgeleri */
  areas: string[];
  /** Fiyat dosyası alınamadığı için bugün karşılaştırmaya girmeyen marketler */
  unavailable?: string[];
  markets: Market[];
  products: Record<string, Product>;
}

export interface Recipe {
  id: string;
  /** Yemek sayfasının adresi */
  slug: string;
  name: string;
  /** Aranırken eşleşen yazımlar (Türkçe karaktersiz, küçük harf) */
  aliases: string[];
  /** Ana yemek mi? Yardımcı yemekler haftalık plana önerilmez */
  main: boolean;
  /** Otomatik öneri ve bütçeye sığdırma yalnızca ev yemeklerini kullanır */
  suggest: boolean;
  /** 4 kişilik miktarlar */
  ingredients: Record<string, number>;
  steps: string[];
  /** Yemeğin kendi fotoğrafının adresi. Google'a tarif bilgisi yalnızca bu varsa verilir */
  image?: string;
}

/** Malzeme -> yerine geçebilecek malzeme */
export interface Swap {
  to: string;
  /** Miktar çarpanı */
  ratio: number;
  /** budget: ucuzlatmak için de önerilir. allergy: yalnızca alerjen uyarısında önerilir */
  reason: 'budget' | 'allergy';
}
export type Swaps = Record<string, Swap>;

/** Tarif listesinde olmayan, kullanıcının onayladığı yemek */
export interface OwnDish {
  name: string;
  /** 4 kişilik miktarlar */
  ingredients: Record<string, number>;
  /** Katalogda karşılığı olmayan, kullanıcının ayrıca alacağı malzemeler */
  missing: string[];
}

export interface Meal {
  /** Tarif kimliği. `own` varsa boştur */
  recipe: string;
  own?: OwnDish;
  servings: number;
  /** Ucuzuyla değiştirilen malzemeler */
  swaps: string[];
}

export interface Plan {
  inCart: boolean;
  servings: number;
  budget: number;
  /** 7 gün, pazartesiden başlar */
  days: (string | null)[];
  swaps: string[];
  /** Son "Bütçeme sığdır" işleminin dökümü */
  log: { days: (string | null)[]; swaps: string[]; changes: { text: string; saved: number }[]; short: number } | null;
}

export interface CartLine {
  product: string;
  /** Paket sayısı */
  count: number;
  /** Bu ürünü isteyen yemekler */
  for: string[];
}
