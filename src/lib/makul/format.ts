import type { Catalog, Product } from './types';

export const tl = (x: number) =>
  `${x.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00a0TL`;
export const tlRound = (x: number) => `${Math.round(x).toLocaleString('tr-TR')}\u00a0TL`;

const number = (x: number) => x.toLocaleString('tr-TR', { maximumFractionDigits: 2 });

/** Bölünerek kullanılan ürünler çeyreğe yuvarlanır: "yarım demet", "1,5 baş" */
const QUARTERS: Record<number, string> = { 0.25: 'çeyrek', 0.5: 'yarım' };

/** Tarifteki miktar: 300 g, 1,2 kg, 40 ml, 2 adet, yarım demet */
export function formatAmount(catalog: Catalog, product: string, amount: number) {
  const { unit } = catalog.products[product];
  if (unit === 'kg' && amount < 1) return `${Math.max(1, Math.round(amount * 1000))} g`;
  if (unit === 'L' && amount < 1) return `${Math.max(1, Math.round(amount * 1000))} ml`;
  if (unit === 'kg' || unit === 'L') return `${number(amount)} ${unit}`;
  if (unit === 'demet' || unit === 'baş' || product === 'ekmek') {
    const quarters = Math.ceil(amount * 4 - 1e-6) / 4;
    return `${QUARTERS[quarters] ?? number(quarters)} ${unit}`;
  }
  return `${number(Math.ceil(amount - 1e-6))} ${unit}`;
}

/** Sepetteki miktar: 2 × 500 g, tartılı üründe 750 g */
export function formatCount(catalog: Catalog, product: string, count: number) {
  const p = catalog.products[product];
  if (!p.packLabel) return formatAmount(catalog, product, count * p.pack);
  return count > 1 ? `${count} × ${p.packLabel}` : p.packLabel;
}

/** Farklı boyları karşılaştırmak için: "kilosu 148,00 TL". Etiketteki fiyat zaten bir birimin fiyatıysa boş */
export function unitPrice(p: Product, price: number) {
  const name = { kg: 'kilosu', L: 'litresi', adet: 'tanesi', demet: '', baş: '', paket: '' }[p.unit];
  return name && p.packLabel && p.pack !== 1 ? `${name} ${tl(price / p.pack)}` : '';
}
/** Teslimat saati: "18.00-20.00" aralığı satır sonunda bölünmez */
export const unbroken = (time: string) => time.replace(/(\d)\s*[-–]\s*(?=\d)/g, '$1-\u2060');
/** Ekrandaki fiyat: tartılı üründe kilosu, ötekilerde paketi */
export const shelfPrice = (p: Product, price: number) => (p.packLabel ? price : price / p.pack);
