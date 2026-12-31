import type { Catalog, CategoryId, Market, Product } from './types';

/*
 * ÖRNEK VERİ. Marketler, fiyatlar ve teslimat kuralları uydurmadır; hiçbir gerçek marketi anlatmaz.
 * Gerçek fiyatlara geçmek için aynı `Catalog` yapısını izinli bir kaynaktan doldurup
 * README "Gerçek fiyatlara geçiş" bölümündeki fiyat dosyasıyla verin.
 */

const AREAS = ['Örnek Bölge 1', 'Örnek Bölge 2', 'Örnek Bölge 3'];
const own = (time: string, min: number, fee: number, freeOver: number, areas?: string[]) => ({ name: 'Randevulu, kendi aracıyla', kind: 'slot' as const, time, min, fee, freeOver, ...(areas && { areas }) });
const fast = (time: string, min: number, fee: number, freeOver: number, areas?: string[]) => ({ name: 'Hızlı kurye', kind: 'now' as const, time, min, fee, freeOver, ...(areas && { areas }) });
const cargo = (time: string, min: number, fee: number, freeOver: number) => ({ name: 'Kargo firmasıyla', time, min, fee, freeOver });

const markets: (Market & { factor: number })[] = [
  { id: 'a', name: 'A Market', factor: 1, extraFee: 4.9, areas: AREAS, delivery: [own('yarın 10.00-12.00', 400, 49.9, 900), fast('yaklaşık 45 dk', 250, 79.9, 0)] },
  { id: 'b', name: 'B Market', factor: 0.94, extraFee: 0, areas: AREAS, delivery: [own('yarın 14.00-18.00', 750, 69.9, 1500)] },
  { id: 'c', name: 'C Market', factor: 0.9, extraFee: 7.5, areas: AREAS, delivery: [cargo('1-2 gün içinde', 1250, 89.9, 0)] },
  { id: 'd', name: 'D Market', factor: 1.07, extraFee: 9.9, areas: AREAS, delivery: [fast('yaklaşık 30 dk', 200, 39.9, 1000)] },
  { id: 'e', name: 'E Market', factor: 1.03, extraFee: 0, areas: AREAS, delivery: [own('bugün 18.00-20.00', 500, 59.9, 1200)] },
  { id: 'f', name: 'F Market', factor: 1.1, extraFee: 12.9, areas: AREAS, delivery: [fast('yaklaşık 20 dk', 150, 34.9, 750)] },
  // Teslimat kuralı bilinmeyen market örneği
  { id: 'g', name: 'G Market', factor: 0.97, extraFee: 0, areas: AREAS, delivery: [] },
  { id: 'h', name: 'H Market', factor: 1.05, extraFee: 5, areas: ['Örnek Bölge 1', 'Örnek Bölge 2'], delivery: [own('yarın 09.00-13.00', 600, 44.9, 1000)] },
  // Yalnızca bir bölgede çalışan market örneği
  { id: 'i', name: 'I Market', factor: 0.95, extraFee: 3.5, areas: ['Örnek Bölge 2'], delivery: [own('yarın 12.00-16.00', 350, 29.9, 800)] },
  { id: 'j', name: 'J Market', factor: 0.96, extraFee: 0, areas: AREAS, delivery: [cargo('2-3 gün içinde', 1500, 99.9, 2500)] },
  // Kuralı bölgeye göre değişen market örneği
  { id: 'k', name: 'K Market', factor: 1.02, extraFee: 6.9, areas: ['Örnek Bölge 1', 'Örnek Bölge 3'], delivery: [own('yarın 10.00-14.00', 450, 39.9, 950, ['Örnek Bölge 1']), own('yarın 16.00-20.00', 900, 79.9, 0, ['Örnek Bölge 3'])] },
  { id: 'l', name: 'L Market', factor: 1.08, extraFee: 0, areas: AREAS, delivery: [fast('yaklaşık 60 dk', 300, 49.9, 0)] },
];

type Row = [id: string, name: string, category: CategoryId, unit: Product['unit'], pack: number, packLabel: string, price: number, missingAt?: number];

// Tartılı ürünlerde (paket etiketi boş) fiyat kilogram içindir
const rows: Row[] = [
  ['patlican', 'Patlıcan', 'sebze', 'kg', 0.25, '', 64],
  ['domates', 'Domates', 'sebze', 'kg', 0.25, '', 58],
  ['biber', 'Sivri biber', 'sebze', 'kg', 0.25, '', 86],
  ['sogan', 'Kuru soğan', 'sebze', 'kg', 0.25, '', 24],
  ['patates', 'Patates', 'sebze', 'kg', 0.25, '', 29],
  ['havuc', 'Havuç', 'sebze', 'kg', 0.25, '', 34],
  ['ispanak', 'Ispanak', 'sebze', 'kg', 0.25, '', 62, 2],
  ['pirasa', 'Pırasa', 'sebze', 'kg', 0.25, '', 44],
  ['salatalik', 'Salatalık', 'sebze', 'kg', 0.25, '', 52],
  ['kabak', 'Kabak', 'sebze', 'kg', 0.25, '', 46],
  ['tfasulye', 'Taze fasulye', 'sebze', 'kg', 0.25, '', 92],
  ['lahana', 'Beyaz lahana', 'sebze', 'kg', 0.25, '', 26],
  ['karnabahar', 'Karnabahar', 'sebze', 'kg', 0.25, '', 48],
  ['mantar', 'Kültür mantarı', 'sebze', 'kg', 0.4, '400 g', 58],
  ['limon', 'Limon', 'sebze', 'kg', 0.25, '', 48],
  ['elma', 'Elma', 'sebze', 'kg', 0.25, '', 46],
  ['maydanoz', 'Maydanoz', 'sebze', 'demet', 1, '1 demet', 15],
  ['sarimsak', 'Sarımsak', 'sebze', 'baş', 3, '3 baş', 36],
  ['kiyma', 'Dana kıyma', 'et', 'kg', 0.25, '', 690],
  ['kusbasi', 'Dana kuşbaşı', 'et', 'kg', 0.25, '', 820, 2],
  ['gogus', 'Tavuk göğüs', 'et', 'kg', 0.25, '', 265],
  ['but', 'Tavuk but', 'et', 'kg', 0.25, '', 148],
  ['yumurta', 'Yumurta', 'sut', 'adet', 10, '10 adet', 72],
  ['yogurt', 'Yoğurt', 'sut', 'kg', 1, '1 kg', 84],
  ['sut', 'Süt', 'sut', 'L', 1, '1 L', 47],
  ['peynir', 'Beyaz peynir', 'sut', 'kg', 0.5, '500 g', 168],
  ['tereyag', 'Tereyağı', 'sut', 'kg', 0.25, '250 g', 162],
  ['kmercimek', 'Kırmızı mercimek', 'bakliyat', 'kg', 1, '1 kg', 74],
  ['ymercimek', 'Yeşil mercimek', 'bakliyat', 'kg', 1, '1 kg', 82],
  ['fasulye', 'Kuru fasulye', 'bakliyat', 'kg', 1, '1 kg', 108],
  ['nohut', 'Nohut', 'bakliyat', 'kg', 1, '1 kg', 96],
  ['barbunya', 'Barbunya', 'bakliyat', 'kg', 1, '1 kg', 128],
  ['pirinc', 'Pirinç', 'bakliyat', 'kg', 1, '1 kg', 88],
  ['bulgur', 'Bulgur', 'bakliyat', 'kg', 1, '1 kg', 46],
  ['makarna', 'Makarna', 'bakliyat', 'kg', 0.5, '500 g', 24],
  ['sehriye', 'Tel şehriye', 'bakliyat', 'kg', 0.5, '500 g', 22],
  ['irmik', 'İrmik', 'bakliyat', 'kg', 0.5, '500 g', 26],
  ['un', 'Un', 'bakliyat', 'kg', 1, '1 kg', 36],
  ['salca', 'Domates salçası', 'temel', 'kg', 0.83, '830 g', 98],
  ['yag', 'Ayçiçek yağı', 'temel', 'L', 1, '1 L', 104],
  ['zeytinyagi', 'Zeytinyağı', 'temel', 'L', 1, '1 L', 390],
  ['tuz', 'Tuz', 'temel', 'kg', 0.75, '750 g', 19],
  ['pul', 'Pul biber', 'temel', 'kg', 0.1, '100 g', 44, 3],
  ['soya', 'Soya sosu', 'temel', 'L', 0.15, '150 ml', 48],
  ['cay', 'Çay', 'temel', 'kg', 0.5, '500 g', 148],
  ['seker', 'Şeker', 'temel', 'kg', 1, '1 kg', 49],
  ['ekmek', 'Ekmek', 'temel', 'adet', 1, '1 adet', 15],
  ['deterjan', 'Bulaşık deterjanı', 'ev', 'adet', 1, '1 şişe', 79],
  ['kagit', 'Tuvalet kağıdı', 'ev', 'paket', 1, '16 rulo', 189, 0],
  ['sabun', 'Sıvı sabun', 'ev', 'adet', 1, '1 şişe', 58],
];

function toProduct([id, name, category, unit, pack, packLabel, price, missingAt]: Row): Product {
  // Marketler arasında inandırıcı ama her derlemede aynı kalan küçük fiyat farkları
  let hash = 7;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  const packPrice = price * (packLabel ? 1 : pack);
  return {
    id, name, category, unit, pack, packLabel,
    prices: markets.map((m, i) =>
      i === missingAt || (i > 3 && (hash * (i + 5)) % 11 === 0)
        ? null
        : Math.max(1, Math.round(packPrice * m.factor * (0.92 + ((hash * (i + 3) * 7) % 17) / 100) * 10) / 10),
    ),
  };
}

export const sampleCatalog: Catalog = {
  isSample: true,
  areas: AREAS,
  markets: markets.map(({ factor: _factor, ...m }) => m),
  products: Object.fromEntries(rows.map((r) => [r[0], toProduct(r)])),
};
