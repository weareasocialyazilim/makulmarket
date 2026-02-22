import type { Product, PriceMatrix } from './types';

export const STATIC_PRODUCTS: Product[] = [
  // Süt & Kahvaltılık
  { id: 'p1', name: 'Tam Yağlı Taze Süt', volume: '1 L', baseAmount: 1, unitType: 'L', category: 'Süt & Kahvaltılık', image: 'p1', tag: 'Günlük', tagColor: 'bg-blue-100 text-blue-800', description: 'Lezzetli ve besleyici, günlük taze süt.', nutrition: { kcal: 60, protein: 3.2, carbs: 4.8, fat: 3.3 } },
  { id: 'p2', name: 'Gezen Tavuk Yumurtası', volume: '10 Adet', baseAmount: 10, unitType: 'adet', category: 'Süt & Kahvaltılık', image: 'p2', tag: 'Organik', tagColor: 'bg-green-100 text-green-800', description: 'Özgür gezen tavuklardan elde edilen, lezzetli ve doğal yumurtalar.', nutrition: { kcal: 155, protein: 13, carbs: 1.1, fat: 11 } },
  { id: 'p3', name: 'Dilimli Tost Peyniri', volume: '200 g', baseAmount: 0.2, unitType: 'kg', category: 'Süt & Kahvaltılık', image: 'p3', tag: null, tagColor: null, description: 'Tost ve sandviçleriniz için pratik, lezzetli ve kolay eriyen dilimli peynir.', nutrition: { kcal: 350, protein: 25, carbs: 1.3, fat: 27 } },
  { id: 'p5', name: 'Geleneksel Tereyağı', volume: '250 g', baseAmount: 0.25, unitType: 'kg', category: 'Süt & Kahvaltılık', image: 'p5', tag: 'Gurme', tagColor: 'bg-amber-100 text-amber-800', description: 'Yemeklerinize ve kahvaltılarınıza eşsiz bir lezzet katacak geleneksel tereyağı.', nutrition: { kcal: 717, protein: 0.9, carbs: 0.1, fat: 81 } },
  
  // Meyve & Sebze
  { id: 'p4', name: 'Salkım Domates', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p4', tag: 'Taze', tagColor: 'bg-red-100 text-red-800', description: 'Yemek ve salatalarınız için sulu ve lezzetli salkım domatesler.', nutrition: { kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2 } },
  { id: 'p8', name: 'Kuru Soğan', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p8', tag: null, tagColor: null, description: 'Her yemeğin temel taşı, lezzet verici kuru soğan.', nutrition: { kcal: 40, protein: 1.1, carbs: 9.3, fat: 0.1 } },
  { id: 'p14', name: 'Taze Sarımsak', volume: '250 g', baseAmount: 0.25, unitType: 'kg', category: 'Meyve & Sebze', image: 'p14', tag: null, tagColor: null, description: 'Yemeklerinize aroma katacak taze ve güçlü sarımsaklar.', nutrition: { kcal: 149, protein: 6.4, carbs: 33, fat: 0.5 } },
  { id: 'p15', name: 'Sarı Patates', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p15', tag: null, tagColor: null, description: 'Kızartmalık ve yemeklik, lezzetli sarı patatesler.', nutrition: { kcal: 77, protein: 2, carbs: 17, fat: 0.1 } },
  { id: 'p21', name: 'Salatalık', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p4', description: 'Salatalar ve sandviçler için taze ve çıtır salatalık.', nutrition: { kcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1 }, tag: 'Çıtır', tagColor: 'bg-green-100 text-green-800' },
  { id: 'p22', name: 'Limon', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Meyve & Sebze', image: 'p4', description: 'Yemeklerinize ve içeceklerinize ferahlık katacak sulu limonlar.', nutrition: { kcal: 29, protein: 1.1, carbs: 9, fat: 0.3 }, tag: null, tagColor: null },

  // Temel Gıda
  { id: 'p6', name: 'Sızma Zeytinyağı', volume: '1 L', baseAmount: 1, unitType: 'L', category: 'Temel Gıda', image: 'p6', tag: 'Soğuk Sıkım', tagColor: 'bg-lime-100 text-lime-800', description: 'Salata ve yemekleriniz için saf ve doğal sızma zeytinyağı.', nutrition: { kcal: 884, protein: 0, carbs: 0, fat: 100 } },
  { id: 'p11', name: 'Baldo Pirinç', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Temel Gıda', image: 'p11', tag: null, tagColor: null, description: 'Tane tane dökülen lezzetli pilavlar için ideal baldo pirinç.', nutrition: { kcal: 360, protein: 6.7, carbs: 79, fat: 0.7 } },
  { id: 'p12', name: 'İtalyan Kesim Makarna', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Temel Gıda', image: 'p12', tag: null, tagColor: null, description: 'Her türlü sosla uyumlu, kaliteli durum buğdayından İtalyan kesim makarna.', nutrition: { kcal: 371, protein: 13, carbs: 75, fat: 1.5 } },
  { id: 'p13', name: 'Domates Salçası', volume: '830 g', baseAmount: 0.83, unitType: 'kg', category: 'Temel Gıda', image: 'p13', tag: 'Ev Tipi', tagColor: 'bg-red-100 text-red-800', description: 'Yemeklerinize renk ve lezzet katacak, yoğun kıvamlı domates salçası.', nutrition: { kcal: 82, protein: 4, carbs: 19, fat: 0.5 } },
  { id: 'p16', name: 'İnce Öğütülmüş Tuz', volume: '750 g', baseAmount: 0.75, unitType: 'kg', category: 'Temel Gıda', image: 'p16', tag: 'İyotlu', tagColor: 'bg-slate-100 text-slate-800', description: 'Yemeklerinizin lezzetini dengelemek için ince öğütülmüş iyotlu tuz.', nutrition: null },
  { id: 'p19', name: 'Buğday Unu', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Temel Gıda', image: 'p19', tag: null, tagColor: null, description: 'Hamur işleri ve tatlılarınız için yüksek kaliteli buğday unu.', nutrition: { kcal: 364, protein: 10, carbs: 76, fat: 1 } },
  { id: 'p20', name: 'Toz Şeker', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Temel Gıda', image: 'p20', tag: null, tagColor: null, description: 'Tatlılarınızı ve içeceklerinizi tatlandırmak için saf toz şeker.', nutrition: { kcal: 387, protein: 0, carbs: 100, fat: 0 } },

  // Et & Tavuk
  { id: 'p9', name: 'Dana Kıyma', volume: '400 g', baseAmount: 0.4, unitType: 'kg', category: 'Et & Tavuk', image: 'p9', tag: 'Az Yağlı', tagColor: 'bg-red-100 text-red-800', description: 'Yemekleriniz için taze çekilmiş, az yağlı dana kıyma.', nutrition: { kcal: 250, protein: 26, carbs: 0, fat: 15 } },
  { id: 'p10', name: 'Tavuk Göğsü', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Et & Tavuk', image: 'p10', tag: null, tagColor: null, description: 'Düşük yağlı ve yüksek proteinli, sağlıklı öğünler için tavuk göğsü.', nutrition: { kcal: 165, protein: 31, carbs: 0, fat: 3.6 } },
  { id: 'p18', name: 'Tavuk Kıyma', volume: '400 g', baseAmount: 0.4, unitType: 'kg', category: 'Et & Tavuk', image: 'p18', tag: null, tagColor: null, description: 'Hafif ve lezzetli köfteler ve yemekler için tavuk kıyma.', nutrition: { kcal: 143, protein: 17, carbs: 0, fat: 8 } },

  // Atıştırmalık
  { id: 'p7', name: 'Sütlü Çikolata', volume: '80 g', baseAmount: 0.08, unitType: 'kg', category: 'Atıştırmalık', image: 'p7', tag: null, tagColor: null, description: 'Tatlı bir mola için klasik sütlü çikolata.', nutrition: { kcal: 535, protein: 8, carbs: 59, fat: 30 } },
  { id: 'p23', name: 'Patates Cipsi', volume: '150 g', baseAmount: 0.15, unitType: 'kg', category: 'Atıştırmalık', image: 'p7', description: 'Klasik, tuzlu ve çıtır patates cipsi.', nutrition: { kcal: 536, protein: 7, carbs: 53, fat: 34 }, tag: 'Klasik', tagColor: 'bg-yellow-100 text-yellow-800' },
  { id: 'p24', name: 'Tuzlu Fıstık', volume: '200 g', baseAmount: 0.2, unitType: 'kg', category: 'Atıştırmalık', image: 'p7', description: 'Kavrulmuş ve tuzlanmış, lezzetli fıstık içi.', nutrition: { kcal: 567, protein: 26, carbs: 16, fat: 49 }, tag: null, tagColor: null },
];

export const STATIC_PRICE_MATRIX: PriceMatrix = {
  "p1": { "m1": { "price": 35.50 }, "m2": { "price": 34.95, "oldPrice": 36.00 }, "m3": { "price": 35.75 } },
  "p2": { "m1": { "price": 45.00 }, "m2": { "price": 46.50 }, "m3": { "price": 44.90 } },
  "p3": { "m1": { "price": 62.90 }, "m2": { "price": 61.50 }, "m3": { "price": 63.25 } },
  "p4": { "m1": { "price": 28.50 }, "m2": { "price": 29.90 }, "m3": { "price": 27.95 } },
  "p5": { "m1": { "price": 85.00 }, "m2": { "price": 84.50 }, "m3": { "price": 86.00, "oldPrice": 89.90 } },
  "p6": { "m1": { "price": 120.50 }, "m2": { "price": 119.90 }, "m3": { "price": 121.00 } },
  "p7": { "m1": { "price": 18.75 }, "m2": { "price": 19.50 }, "m3": { "price": 18.90 } },
  "p8": { "m1": { "price": 12.90 }, "m2": { "price": 13.50 }, "m3": { "price": 12.75 } },
  "p9": { "m1": { "price": 150.00, "oldPrice": 165.00 }, "m2": { "price": 148.90 }, "m3": { "price": 152.00 } },
  "p10": { "m1": { "price": 95.50 }, "m2": { "price": 94.90 }, "m3": { "price": 96.00 } },
  "p11": { "m1": { "price": 42.50 }, "m2": { "price": 41.90 }, "m3": { "price": 43.00 } },
  "p12": { "m1": { "price": 15.50 }, "m2": { "price": 14.90 }, "m3": { "price": 15.75, "oldPrice": 16.50 } },
  "p13": { "m1": { "price": 38.50 }, "m2": { "price": 37.90 }, "m3": { "price": 39.00 } },
  "p14": { "m1": { "price": 10.50 }, "m2": { "price": 11.00 }, "m3": { "price": 10.25 } },
  "p15": { "m1": { "price": 14.50 }, "m2": { "price": 15.00 }, "m3": { "price": 14.25 } },
  "p16": { "m1": { "price": 8.50 }, "m2": { "price": 8.90 }, "m3": { "price": 8.25 } },
  "p18": { "m1": { "price": 75.00 }, "m2": { "price": 74.50 }, "m3": { "price": 76.00 } },
  "p19": { "m1": { "price": 25.50 }, "m2": { "price": 24.90 }, "m3": { "price": 26.00, "oldPrice": 27.50 } },
  "p20": { "m1": { "price": 30.50 }, "m2": { "price": 29.90 }, "m3": { "price": 31.00 } },
  "p21": { "m1": { "price": 19.90 }, "m2": { "price": 18.50, "oldPrice": 21.00 }, "m3": { "price": 20.50 } },
  "p22": { "m1": { "price": 17.50 }, "m2": { "price": 17.90 }, "m3": { "price": 16.95 } },
  "p23": { "m1": { "price": 22.00 }, "m2": { "price": 23.50 }, "m3": { "price": 21.90 } },
  "p24": { "m2": { "price": 45.90 }, "m3": { "price": 44.50 } }
};
