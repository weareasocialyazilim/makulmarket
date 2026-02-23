import type { Product, PriceMatrix } from './types';

export const STATIC_PRODUCTS: Product[] = [
  // Süt & Kahvaltılık (Besin değerleri: 100ml veya 100g başına)
  // Süt: 61 kcal / 100ml (Tam yağlı, USDA)
  { id: 'p1', name: 'Tam Yağlı Taze Süt', volume: '1 L', baseAmount: 1, unitType: 'L', category: 'Süt & Kahvaltılık', image: 'p1', tag: 'Günlük', tagColor: 'bg-blue-100 text-blue-800', description: 'Lezzetli ve besleyici, günlük taze süt.', nutrition: { kcal: 61, protein: 3.2, carbs: 4.8, fat: 3.3 } },
  // Yumurta: 1 adet ~60g → 72 kcal/adet (USDA large egg)
  { id: 'p2', name: 'Gezen Tavuk Yumurtası', volume: '10 Adet', baseAmount: 10, unitType: 'adet', category: 'Süt & Kahvaltılık', image: 'p2', tag: 'Organik', tagColor: 'bg-green-100 text-green-800', description: 'Özgür gezen tavuklardan elde edilen, lezzetli ve doğal yumurtalar.', nutrition: { kcal: 72, protein: 6.3, carbs: 0.4, fat: 5.0 } },
  // İşlenmiş peynir dilim: ~300 kcal/100g
  { id: 'p3', name: 'Dilimli Tost Peyniri', volume: '200 g', baseAmount: 0.2, unitType: 'kg', category: 'Süt & Kahvaltılık', image: 'p3', tag: null, tagColor: null, description: 'Tost ve sandviçleriniz için pratik, lezzetli ve kolay eriyen dilimli peynir.', nutrition: { kcal: 302, protein: 18.9, carbs: 4.5, fat: 23.2 } },
  // Tereyağı: 717 kcal/100g (USDA)
  { id: 'p5', name: 'Geleneksel Tereyağı', volume: '250 g', baseAmount: 0.25, unitType: 'kg', category: 'Süt & Kahvaltılık', image: 'p5', tag: 'Gurme', tagColor: 'bg-amber-100 text-amber-800', description: 'Yemeklerinize ve kahvaltılarınıza eşsiz bir lezzet katacak geleneksel tereyağı.', nutrition: { kcal: 717, protein: 0.9, carbs: 0.1, fat: 81.1 } },

  // Meyve & Sebze (100g başına)
  // Domates: 18 kcal/100g (USDA)
  { id: 'p4', name: 'Salkım Domates', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p4', tag: 'Taze', tagColor: 'bg-red-100 text-red-800', description: 'Yemek ve salatalarınız için sulu ve lezzetli salkım domatesler.', nutrition: { kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2 } },
  // Kuru soğan: 40 kcal/100g (USDA)
  { id: 'p8', name: 'Kuru Soğan', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p8', tag: null, tagColor: null, description: 'Her yemeğin temel taşı, lezzet verici kuru soğan.', nutrition: { kcal: 40, protein: 1.1, carbs: 9.3, fat: 0.1 } },
  // Sarımsak: 149 kcal/100g (USDA)
  { id: 'p14', name: 'Taze Sarımsak', volume: '250 g', baseAmount: 0.25, unitType: 'kg', category: 'Meyve & Sebze', image: 'p14', tag: null, tagColor: null, description: 'Yemeklerinize aroma katacak taze ve güçlü sarımsaklar.', nutrition: { kcal: 149, protein: 6.4, carbs: 33.1, fat: 0.5 } },
  // Patates: 77 kcal/100g çiğ (USDA)
  { id: 'p15', name: 'Sarı Patates', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p15', tag: null, tagColor: null, description: 'Kızartmalık ve yemeklik, lezzetli sarı patatesler.', nutrition: { kcal: 77, protein: 2.0, carbs: 17.5, fat: 0.1 } },
  // Salatalık: 15 kcal/100g (USDA)
  { id: 'p21', name: 'Salatalık', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p4', description: 'Salatalar ve sandviçler için taze ve çıtır salatalık.', nutrition: { kcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1 }, tag: 'Çıtır', tagColor: 'bg-green-100 text-green-800' },
  // Limon: 29 kcal/100g (USDA)
  { id: 'p22', name: 'Limon', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Meyve & Sebze', image: 'p4', description: 'Yemeklerinize ve içeceklerinize ferahlık katacak sulu limonlar.', nutrition: { kcal: 29, protein: 1.1, carbs: 9.3, fat: 0.3 }, tag: null, tagColor: null },

  // Temel Gıda (100g/100ml başına)
  // Sızma zeytinyağı: 884 kcal/100ml (USDA)
  { id: 'p6', name: 'Sızma Zeytinyağı', volume: '1 L', baseAmount: 1, unitType: 'L', category: 'Temel Gıda', image: 'p6', tag: 'Soğuk Sıkım', tagColor: 'bg-lime-100 text-lime-800', description: 'Salata ve yemekleriniz için saf ve doğal sızma zeytinyağı.', nutrition: { kcal: 884, protein: 0, carbs: 0, fat: 100 } },
  // Baldo pirinç pişmemiş: 360 kcal/100g (USDA)
  { id: 'p11', name: 'Baldo Pirinç', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Temel Gıda', image: 'p11', tag: null, tagColor: null, description: 'Tane tane dökülen lezzetli pilavlar için ideal baldo pirinç.', nutrition: { kcal: 360, protein: 6.7, carbs: 79.0, fat: 0.7 } },
  // Durum buğdayı makarna pişmemiş: 371 kcal/100g (USDA)
  { id: 'p12', name: 'İtalyan Kesim Makarna', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Temel Gıda', image: 'p12', tag: null, tagColor: null, description: 'Her türlü sosla uyumlu, kaliteli durum buğdayından İtalyan kesim makarna.', nutrition: { kcal: 371, protein: 13.0, carbs: 74.7, fat: 1.5 } },
  // Domates salçası: 82 kcal/100g (USDA)
  { id: 'p13', name: 'Domates Salçası', volume: '830 g', baseAmount: 0.83, unitType: 'kg', category: 'Temel Gıda', image: 'p13', tag: 'Ev Tipi', tagColor: 'bg-red-100 text-red-800', description: 'Yemeklerinize renk ve lezzet katacak, yoğun kıvamlı domates salçası.', nutrition: { kcal: 82, protein: 4.1, carbs: 18.9, fat: 0.5 } },
  // Tuz: kalori yok
  { id: 'p16', name: 'İnce Öğütülmüş Tuz', volume: '750 g', baseAmount: 0.75, unitType: 'kg', category: 'Temel Gıda', image: 'p16', tag: 'İyotlu', tagColor: 'bg-slate-100 text-slate-800', description: 'Yemeklerinizin lezzetini dengelemek için ince öğütülmüş iyotlu tuz.', nutrition: null },
  // Buğday unu: 364 kcal/100g (USDA)
  { id: 'p19', name: 'Buğday Unu', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Temel Gıda', image: 'p19', tag: null, tagColor: null, description: 'Hamur işleri ve tatlılarınız için yüksek kaliteli buğday unu.', nutrition: { kcal: 364, protein: 10.3, carbs: 76.3, fat: 1.0 } },
  // Toz şeker: 387 kcal/100g (USDA)
  { id: 'p20', name: 'Toz Şeker', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Temel Gıda', image: 'p20', tag: null, tagColor: null, description: 'Tatlılarınızı ve içeceklerinizi tatlandırmak için saf toz şeker.', nutrition: { kcal: 387, protein: 0, carbs: 100, fat: 0 } },

  // Et & Tavuk (100g başına, çiğ)
  // Dana kıyma (%15 yağ): 215 kcal/100g (USDA)
  { id: 'p9', name: 'Dana Kıyma', volume: '400 g', baseAmount: 0.4, unitType: 'kg', category: 'Et & Tavuk', image: 'p9', tag: 'Az Yağlı', tagColor: 'bg-red-100 text-red-800', description: 'Yemekleriniz için taze çekilmiş, az yağlı dana kıyma.', nutrition: { kcal: 215, protein: 26.1, carbs: 0, fat: 12.0 } },
  // Tavuk göğsü: 120 kcal/100g çiğ (USDA)
  { id: 'p10', name: 'Tavuk Göğsü', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Et & Tavuk', image: 'p10', tag: null, tagColor: null, description: 'Düşük yağlı ve yüksek proteinli, sağlıklı öğünler için tavuk göğsü.', nutrition: { kcal: 120, protein: 22.5, carbs: 0, fat: 2.6 } },
  // Tavuk kıyma: 143 kcal/100g (USDA)
  { id: 'p18', name: 'Tavuk Kıyma', volume: '400 g', baseAmount: 0.4, unitType: 'kg', category: 'Et & Tavuk', image: 'p18', tag: null, tagColor: null, description: 'Hafif ve lezzetli köfteler ve yemekler için tavuk kıyma.', nutrition: { kcal: 143, protein: 17.4, carbs: 0, fat: 7.9 } },

  // Atıştırmalık (100g başına)
  // Sütlü çikolata: 535 kcal/100g (USDA)
  { id: 'p7', name: 'Sütlü Çikolata', volume: '80 g', baseAmount: 0.08, unitType: 'kg', category: 'Atıştırmalık', image: 'p7', tag: null, tagColor: null, description: 'Tatlı bir mola için klasik sütlü çikolata.', nutrition: { kcal: 535, protein: 7.7, carbs: 59.4, fat: 29.7 } },
  // Patates cipsi: 536 kcal/100g (USDA)
  { id: 'p23', name: 'Patates Cipsi', volume: '150 g', baseAmount: 0.15, unitType: 'kg', category: 'Atıştırmalık', image: 'p7', description: 'Klasik, tuzlu ve çıtır patates cipsi.', nutrition: { kcal: 536, protein: 7.0, carbs: 52.9, fat: 34.6 }, tag: 'Klasik', tagColor: 'bg-yellow-100 text-yellow-800' },
  // Tuzlu fıstık: 567 kcal/100g (USDA)
  { id: 'p24', name: 'Tuzlu Fıstık', volume: '200 g', baseAmount: 0.2, unitType: 'kg', category: 'Atıştırmalık', image: 'p7', description: 'Kavrulmuş ve tuzlanmış, lezzetli fıstık içi.', nutrition: { kcal: 567, protein: 25.8, carbs: 15.6, fat: 49.2 }, tag: null, tagColor: null },
];

export const STATIC_PRICE_MATRIX: PriceMatrix = {
  "p1": { "m1": { "price": 35.50 }, "m2": { "price": 34.95, "oldPrice": 36.00 }, "m3": { "price": 35.75 }, "m4": { "price": 34.90 }, "m5": { "price": 36.20 }, "m6": { "price": 34.50 }, "m7": { "price": 35.80 }, "m8": { "price": 35.10 }, "m9": { "price": 35.40 } },
  "p2": { "m1": { "price": 45.00 }, "m2": { "price": 46.50 }, "m3": { "price": 44.90 }, "m4": { "price": 44.50, "oldPrice": 47.00 }, "m5": { "price": 47.00 }, "m6": { "price": 43.90 }, "m7": { "price": 45.50 }, "m8": { "price": 46.00 }, "m9": { "price": 45.20 } },
  "p3": { "m1": { "price": 62.90 }, "m2": { "price": 61.50 }, "m3": { "price": 63.25 }, "m4": { "price": 60.90 }, "m5": { "price": 64.00 }, "m6": { "price": 59.90 }, "m7": { "price": 62.50 }, "m8": { "price": 61.90 }, "m9": { "price": 63.00 } },
  "p4": { "m1": { "price": 28.50 }, "m2": { "price": 29.90 }, "m3": { "price": 27.95 }, "m4": { "price": 27.50 }, "m5": { "price": 30.50 }, "m6": { "price": 26.90 }, "m7": { "price": 28.90 }, "m8": { "price": 29.00 }, "m9": { "price": 28.20 } },
  "p5": { "m1": { "price": 85.00 }, "m2": { "price": 84.50 }, "m3": { "price": 86.00, "oldPrice": 89.90 }, "m4": { "price": 83.90 }, "m5": { "price": 87.00 }, "m6": { "price": 82.50 }, "m7": { "price": 85.50 }, "m8": { "price": 84.90 }, "m9": { "price": 85.20 } },
  "p6": { "m1": { "price": 120.50 }, "m2": { "price": 119.90 }, "m3": { "price": 121.00 }, "m4": { "price": 118.90 }, "m5": { "price": 122.00 }, "m6": { "price": 117.50 }, "m7": { "price": 120.90 }, "m8": { "price": 119.50 }, "m9": { "price": 121.50 } },
  "p7": { "m1": { "price": 18.75 }, "m2": { "price": 19.50 }, "m3": { "price": 18.90 }, "m4": { "price": 18.50 }, "m5": { "price": 20.00 }, "m6": { "price": 18.25 }, "m7": { "price": 19.20 }, "m8": { "price": 19.00 }, "m9": { "price": 18.80 } },
  "p8": { "m1": { "price": 12.90 }, "m2": { "price": 13.50 }, "m3": { "price": 12.75 }, "m4": { "price": 12.50 }, "m5": { "price": 14.00 }, "m6": { "price": 12.00 }, "m7": { "price": 13.20 }, "m8": { "price": 13.00 }, "m9": { "price": 12.80 } },
  "p9": { "m1": { "price": 150.00, "oldPrice": 165.00 }, "m2": { "price": 148.90 }, "m3": { "price": 152.00 }, "m4": { "price": 147.90 }, "m5": { "price": 155.00 }, "m6": { "price": 145.00 }, "m7": { "price": 151.00 }, "m8": { "price": 150.50 }, "m9": { "price": 149.90 } },
  "p10": { "m1": { "price": 95.50 }, "m2": { "price": 94.90 }, "m3": { "price": 96.00 }, "m4": { "price": 93.90 }, "m5": { "price": 98.00 }, "m6": { "price": 92.50 }, "m7": { "price": 95.90 }, "m8": { "price": 94.50 }, "m9": { "price": 96.50 } },
  "p11": { "m1": { "price": 42.50 }, "m2": { "price": 41.90 }, "m3": { "price": 43.00 }, "m4": { "price": 41.50 }, "m5": { "price": 44.00 }, "m6": { "price": 40.90 }, "m7": { "price": 42.90 }, "m8": { "price": 42.00 }, "m9": { "price": 43.50 } },
  "p12": { "m1": { "price": 15.50 }, "m2": { "price": 14.90 }, "m3": { "price": 15.75, "oldPrice": 16.50 }, "m4": { "price": 14.50 }, "m5": { "price": 16.00 }, "m6": { "price": 14.00 }, "m7": { "price": 15.20 }, "m8": { "price": 15.00 }, "m9": { "price": 15.40 } },
  "p13": { "m1": { "price": 38.50 }, "m2": { "price": 37.90 }, "m3": { "price": 39.00 }, "m4": { "price": 37.50 }, "m5": { "price": 40.00 }, "m6": { "price": 36.90 }, "m7": { "price": 38.90 }, "m8": { "price": 38.00 }, "m9": { "price": 39.50 } },
  "p14": { "m1": { "price": 10.50 }, "m2": { "price": 11.00 }, "m3": { "price": 10.25 }, "m4": { "price": 9.90 }, "m5": { "price": 11.50 }, "m6": { "price": 9.50 }, "m7": { "price": 10.80 }, "m8": { "price": 10.60 }, "m9": { "price": 10.90 } },
  "p15": { "m1": { "price": 14.50 }, "m2": { "price": 15.00 }, "m3": { "price": 14.25 }, "m4": { "price": 13.90 }, "m5": { "price": 15.50 }, "m6": { "price": 13.50 }, "m7": { "price": 14.80 }, "m8": { "price": 14.60 }, "m9": { "price": 14.90 } },
  "p16": { "m1": { "price": 8.50 }, "m2": { "price": 8.90 }, "m3": { "price": 8.25 }, "m4": { "price": 7.90 }, "m5": { "price": 9.00 }, "m6": { "price": 7.50 }, "m7": { "price": 8.80 }, "m8": { "price": 8.60 }, "m9": { "price": 8.70 } },
  "p18": { "m1": { "price": 75.00 }, "m2": { "price": 74.50 }, "m3": { "price": 76.00 }, "m4": { "price": 73.90 }, "m5": { "price": 78.00 }, "m6": { "price": 72.50 }, "m7": { "price": 75.90 }, "m8": { "price": 74.90 }, "m9": { "price": 76.50 } },
  "p19": { "m1": { "price": 25.50 }, "m2": { "price": 24.90 }, "m3": { "price": 26.00, "oldPrice": 27.50 }, "m4": { "price": 24.50 }, "m5": { "price": 27.00 }, "m6": { "price": 23.90 }, "m7": { "price": 25.90 }, "m8": { "price": 25.00 }, "m9": { "price": 26.50 } },
  "p20": { "m1": { "price": 30.50 }, "m2": { "price": 29.90 }, "m3": { "price": 31.00 }, "m4": { "price": 29.50 }, "m5": { "price": 32.00 }, "m6": { "price": 28.90 }, "m7": { "price": 30.90 }, "m8": { "price": 30.00 }, "m9": { "price": 31.50 } },
  "p21": { "m1": { "price": 19.90 }, "m2": { "price": 18.50, "oldPrice": 21.00 }, "m3": { "price": 20.50 }, "m4": { "price": 18.90 }, "m5": { "price": 21.00 }, "m6": { "price": 18.00 }, "m7": { "price": 20.00 }, "m8": { "price": 19.50 }, "m9": { "price": 19.80 } },
  "p22": { "m1": { "price": 17.50 }, "m2": { "price": 17.90 }, "m3": { "price": 16.95 }, "m4": { "price": 16.50 }, "m5": { "price": 18.50 }, "m6": { "price": 16.00 }, "m7": { "price": 17.80 }, "m8": { "price": 17.20 }, "m9": { "price": 17.60 } },
  "p23": { "m1": { "price": 22.00 }, "m2": { "price": 23.50 }, "m3": { "price": 21.90 }, "m4": { "price": 21.50 }, "m5": { "price": 24.00 }, "m6": { "price": 20.90 }, "m7": { "price": 22.50 }, "m8": { "price": 23.00 }, "m9": { "price": 22.20 } },
  "p24": { "m1": { "price": 46.50 }, "m2": { "price": 45.90 }, "m3": { "price": 44.50 }, "m4": { "price": 43.90, "oldPrice": 46.00 }, "m5": { "price": 47.00 }, "m6": { "price": 42.90 }, "m7": { "price": 45.50 }, "m8": { "price": 46.00 }, "m9": { "price": 45.20 } }
};
