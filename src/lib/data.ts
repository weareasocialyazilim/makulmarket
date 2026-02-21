import type { Market, MarketCategory, RecipeCategory, Product, Recipe, PriceMatrix, Pantry } from './types';

export const MARKETS: Market[] = [
  { id: 'm1', name: 'Getir', color: 'bg-purple-600', textColor: 'text-purple-700', deliveryFee: 29.90, minOrder: 150, logo: 'G', url: 'https://getir.com' },
  { id: 'm2', name: 'Migros', color: 'bg-orange-500', textColor: 'text-orange-600', deliveryFee: 19.90, minOrder: 200, logo: 'M', url: 'https://www.migros.com.tr' },
  { id: 'm3', name: 'Şok', color: 'bg-blue-600', textColor: 'text-blue-700', deliveryFee: 14.90, minOrder: 100, logo: 'Ş', url: 'https://www.sokmarket.com.tr' },
];

export const MARKET_CATEGORIES: MarketCategory[] = [
  { id: 'all', name: 'Tüm Ürünler', icon: '🌟' },
  { id: 'c1', name: 'Süt & Kahvaltılık', icon: '🥚' },
  { id: 'c2', name: 'Meyve & Sebze', icon: '🍎' },
  { id: 'c3', name: 'Temel Gıda', icon: '🧂' },
  { id: 'c4', name: 'Et & Tavuk', icon: '🥩' },
  { id: 'c5', name: 'Atıştırmalık', icon: '🍫' },
];

export const RECIPE_CATEGORIES: RecipeCategory[] = [
  { id: 'all', name: 'Tüm Tarifler' },
  { id: 'pratik', name: 'Pratik Lezzetler' },
  { id: 'anayemek', name: 'Ana Yemekler' },
  { id: 'tatli', name: 'Tatlılar' },
  { id: 'saglikli', name: 'Sağlıklı / Fit' },
];

export const PRODUCTS: Product[] = [
  { id: 'p1', name: 'Tam Yağlı Taze Süt', volume: '1 L', baseAmount: 1, unitType: 'L', category: 'Süt & Kahvaltılık', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&h=200&fit=crop', tag: 'Çok Satan', tagColor: 'text-rose-500 bg-rose-50 border-rose-200', description: 'Doğal tam yağlı inek sütü.', nutrition: { kcal: 610, protein: 33, carbs: 47, fat: 33 } },
  { id: 'p2', name: 'Gezen Tavuk Yumurtası', volume: '10\'lu', baseAmount: 10, unitType: 'adet', category: 'Süt & Kahvaltılık', image: 'https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=200&h=200&fit=crop', tag: 'Protein', tagColor: 'text-blue-500 bg-blue-50 border-blue-200', description: 'Serbest gezen tavuk yumurtası.', nutrition: { kcal: 780, protein: 65, carbs: 5, fat: 55 } },
  { id: 'p3', name: 'Dilimli Tost Peyniri', volume: '400 g', baseAmount: 0.4, unitType: 'kg', category: 'Süt & Kahvaltılık', image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=200&h=200&fit=crop', tag: 'İndirim', tagColor: 'text-indigo-500 bg-indigo-50 border-indigo-200', description: 'Mükemmel eriyen dilimli peynir.', nutrition: { kcal: 1200, protein: 92, carbs: 12, fat: 96 } },
  { id: 'p5', name: 'Geleneksel Tereyağı', volume: '250 g', baseAmount: 0.25, unitType: 'kg', category: 'Süt & Kahvaltılık', image: 'https://images.unsplash.com/photo-1589134712653-f472ce7337bd?w=200&h=200&fit=crop', tag: null, description: 'Saf inek tereyağı.', nutrition: { kcal: 1790, protein: 2, carbs: 1, fat: 200 } },
  { id: 'p4', name: 'Salkım Domates', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=200&h=200&fit=crop', tag: null, description: 'Sulu salkım domatesler.', nutrition: { kcal: 180, protein: 9, carbs: 39, fat: 2 } },
  { id: 'p8', name: 'Kuru Soğan', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=200&h=200&fit=crop', tag: null, description: 'Yemeklik sarı kuru soğan.', nutrition: { kcal: 400, protein: 11, carbs: 90, fat: 1 } },
  { id: 'p14', name: 'Taze Sarımsak', volume: '250 g', baseAmount: 0.25, unitType: 'kg', category: 'Meyve & Sebze', image: 'https://images.unsplash.com/photo-1540148426945-1473051f829f?w=200&h=200&fit=crop', tag: null, description: 'Yemeklerin gizli kahramanı.', nutrition: { kcal: 370, protein: 15, carbs: 82, fat: 1 } },
  { id: 'p15', name: 'Sarı Patates', volume: '2 kg', baseAmount: 2, unitType: 'kg', category: 'Meyve & Sebze', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=200&fit=crop', tag: null, description: 'Kızartmalık ve yemeklik.', nutrition: { kcal: 1540, protein: 40, carbs: 350, fat: 2 } },
  { id: 'p6', name: 'Sızma Zeytinyağı', volume: '1 L', baseAmount: 1, unitType: 'L', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=200&h=200&fit=crop', tag: 'Organik', tagColor: 'text-green-600 bg-green-50 border-green-200', description: 'Soğuk sıkım zeytinyağı.', nutrition: { kcal: 8200, protein: 0, carbs: 0, fat: 910 } },
  { id: 'p11', name: 'Baldo Pirinç', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?w=200&h=200&fit=crop', tag: null, description: 'Tane tane dökülen pirinç.', nutrition: { kcal: 3500, protein: 70, carbs: 780, fat: 10 } },
  { id: 'p12', name: 'İtalyan Kesim Makarna', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1551462147-16fabc093716?w=200&h=200&fit=crop', tag: null, description: 'Sert buğdaydan üretilmiş.', nutrition: { kcal: 1800, protein: 60, carbs: 365, fat: 8 } },
  { id: 'p13', name: 'Domates Salçası', volume: '800 g', baseAmount: 0.8, unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1588101438902-8618eb4eb611?w=200&h=200&fit=crop', tag: null, description: 'Yoğun domates salçası.', nutrition: { kcal: 650, protein: 35, carbs: 120, fat: 4 } },
  { id: 'p16', name: 'İnce Öğütülmüş Tuz', volume: '750 g', baseAmount: 0.75, unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1626197031507-c17099753214?w=200&h=200&fit=crop', tag: null, description: 'İyotlu ince sofra tuzu.', nutrition: { kcal: 0, protein: 0, carbs: 0, fat: 0 } },
  { id: 'p19', name: 'Buğday Unu', volume: '2 kg', baseAmount: 2, unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop', tag: null, description: 'Tatlı ve tuzlu hamur işleri için ideal.', nutrition: { kcal: 7200, protein: 200, carbs: 1460, fat: 20 } },
  { id: 'p20', name: 'Toz Şeker', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1581441363689-1f3c3c41463a?w=200&h=200&fit=crop', tag: null, description: 'İnce taneli beyaz toz şeker.', nutrition: { kcal: 4000, protein: 0, carbs: 1000, fat: 0 } },
  { id: 'p9', name: 'Dana Kıyma', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Et & Tavuk', image: 'https://images.unsplash.com/photo-1588168333986-5078d3ae3976?w=200&h=200&fit=crop', tag: null, description: 'Orta yağlı dana kıyma.', nutrition: { kcal: 1250, protein: 95, carbs: 0, fat: 90 } },
  { id: 'p10', name: 'Tavuk Göğsü', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Et & Tavuk', image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop', tag: 'Fit Seçim', tagColor: 'text-emerald-600 bg-emerald-50 border-emerald-200', description: 'Yağsız protein kaynağı.', nutrition: { kcal: 550, protein: 115, carbs: 0, fat: 8 } },
  { id: 'p18', name: 'Tavuk Kıyma', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Et & Tavuk', image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop', tag: 'Alternatif', tagColor: 'text-cyan-600 bg-cyan-50 border-cyan-200', description: 'Dana kıymaya sağlıklı alternatif.', nutrition: { kcal: 700, protein: 100, carbs: 0, fat: 30 } },
  { id: 'p7', name: 'Sütlü Çikolata', volume: '60 g', baseAmount: 0.06, unitType: 'kg', category: 'Atıştırmalık', image: 'https://images.unsplash.com/photo-1548813351-871ce2868202?w=200&h=200&fit=crop', tag: null, description: 'Yoğun sütlü premium çikolata.', nutrition: { kcal: 320, protein: 4, carbs: 36, fat: 18 } },
];

export const getSafeProduct = (id: string): Product => PRODUCTS.find(p => p.id === id) || PRODUCTS[0];

export const STATIC_RECIPES: Recipe[] = [
  {
    id: 'r1', 
    title: 'Geleneksel Fırın Köfte ve Patates', 
    prepTime: '20 dk', cookTime: '35 dk', baseServings: 4, difficulty: 'Orta', category: 'anayemek', xpReward: 70, isPremium: false,
    image: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=600&h=400&fit=crop',
    description: 'Aile sofralarının vazgeçilmezi, baharatlarla lezzetlendirilmiş tam kıvamında fırın köfte.',
    ingredients: [
      { productId: 'p9', reqAmount: 0.5, reqUnit: 'kg', note: 'Ana malzeme', substitutes: ['p18'] },
      { productId: 'p15', reqAmount: 0.5, reqUnit: 'kg', note: 'Elma dilim doğranmış patates' },
      { productId: 'p8', reqAmount: 0.2, reqUnit: 'kg', note: 'İnce rendelenmiş soğan' },
      { productId: 'p14', reqAmount: 0.02, reqUnit: 'kg', note: 'Ezilmiş sarımsak (2 diş)' },
      { productId: 'p13', reqAmount: 0.05, reqUnit: 'kg', note: 'Sosu için domates salçası' },
    ],
    steps: [
      'Derin bir kaba kıymayı, rendelenmiş soğanı ve ezilmiş sarımsağı ekleyip yoğurun.',
      'Ceviz büyüklüğünde parçalar koparıp şekil verin.',
      'Patatesleri elma dilimi şeklinde doğrayıp köftelerle birlikte fırın tepsisine dizin.',
      'Salçayı 1 bardak sıcak suyla açın, tepsinin üzerinde gezdirin.',
      'Önceden ısıtılmış 200 derece fırında patatesler kızarana kadar pişirin.'
    ]
  },
  {
    id: 'r2', 
    title: 'Yüksek Proteinli Tavuklu Pilav', 
    prepTime: '10 dk', cookTime: '20 dk', baseServings: 2, difficulty: 'Kolay', category: 'saglikli', xpReward: 50, isPremium: false,
    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&h=400&fit=crop',
    description: 'Sporcuların favorisi, düşük yağlı ve yüksek proteinli, tam ölçülü tavuklu pilav.',
    ingredients: [
      { productId: 'p10', reqAmount: 0.4, reqUnit: 'kg', note: 'Kuşbaşı doğranmış tavuk' },
      { productId: 'p11', reqAmount: 0.2, reqUnit: 'kg', note: 'Yıkanmış süzülmüş pirinç' },
      { productId: 'p5', reqAmount: 0.05, reqUnit: 'kg', note: 'Kavururken lezzet katar', substitutes: ['p6'] },
      { productId: 'p16', reqAmount: 0.01, reqUnit: 'kg', note: 'Tatlandırmak için tuz' },
    ],
    steps: [
      'Pirinçleri sıcak tuzlu suda 15 dakika bekletip nişastasından arındırın ve süzün.',
      'Tavukları ayrı bir tavada suyunu salıp çekene kadar soteleyin, hafif tuz ekleyin.',
      'Pilav tenceresinde yağı kızdırıp pirinçleri şeffaflaşana kadar kavurun.',
      'Pirinçlerin üzerini 1 parmak geçecek kadar sıcak su ekleyip kısık ateşte demlenmeye bırakın.',
      'Pilavı tabağa alıp, üzerine sotelediğiniz tavukları ekleyerek servis yapın.'
    ]
  }
];

export const INITIAL_PANTRY: Pantry = {
  'p6': { date: 'Geçen Ay (Manuel)' },
  'p16': { date: 'Geçen Ay (Manuel)' },
  'p19': { date: 'Geçen Ay (Manuel)' }
};

export const INITIAL_PRICE_MATRIX: PriceMatrix = {
  'p1': { 'm1': { price: 32.50 }, 'm2': { price: 29.90, oldPrice: 35.00 }, 'm3': { price: 28.50 } },
  'p2': { 'm1': { price: 65.00 }, 'm2': { price: 69.90 }, 'm3': { price: 62.00, oldPrice: 75.00 } },
  'p3': { 'm1': { price: 145.00, oldPrice: 160.00 }, 'm2': { price: 135.00 }, 'm3': { price: 139.90 } },
  'p4': { 'm1': { price: 45.90 }, 'm2': { price: 42.50 }, 'm3': { price: 46.00 } }, 
  'p5': { 'm1': { price: 85.00 }, 'm2': { price: 79.90 }, 'm3': { price: 75.00 } }, 
  'p6': { 'm1': { price: 320.00 }, 'm2': { price: 295.00, oldPrice: 340.00 }, 'm3': { price: 310.00 } }, 
  'p7': { 'm1': { price: 22.00 }, 'm2': { price: 19.50 }, 'm3': { price: 18.90 } }, 
  'p8': { 'm1': { price: 18.00 }, 'm2': { price: 15.50 }, 'm3': { price: 14.90 } }, 
  'p9': { 'm1': { price: 350.00 }, 'm2': { price: 345.00 }, 'm3': { price: 330.00 } }, 
  'p10': { 'm1': { price: 120.00 }, 'm2': { price: 115.00, oldPrice: 130.00 }, 'm3': { price: 109.90 } }, 
  'p11': { 'm1': { price: 85.00 }, 'm2': { price: 79.90 }, 'm3': { price: 75.00 } }, 
  'p12': { 'm1': { price: 24.50 }, 'm2': { price: 22.90 }, 'm3': { price: 21.00 } }, 
  'p13': { 'm1': { price: 75.00 }, 'm2': { price: 69.90, oldPrice: 85.00 }, 'm3': { price: 65.00 } }, 
  'p14': { 'm1': { price: 45.00 }, 'm2': { price: 42.00 }, 'm3': { price: 39.90 } }, 
  'p15': { 'm1': { price: 60.00 }, 'm2': { price: 55.00 }, 'm3': { price: 49.90 } }, 
  'p16': { 'm1': { price: 15.00 }, 'm2': { price: 12.50 }, 'm3': { price: 11.90 } }, 
  'p18': { 'm1': { price: 180.00 }, 'm2': { price: 175.00 }, 'm3': { price: 169.90 } }, 
  'p19': { 'm1': { price: 45.00 }, 'm2': { price: 42.50 }, 'm3': { price: 39.90 } }, 
  'p20': { 'm1': { price: 35.00 }, 'm2': { price: 32.50 }, 'm3': { price: 29.90 } }, 
};

export const formatAmount = (amount: number, unit: string) => {
  if (unit === 'adet') return `${Math.ceil(amount)} Adet`;
  if (unit === 'kg' && amount < 1) return `${Math.round(amount * 1000)} g`;
  if (unit === 'L' && amount < 1) return `${Math.round(amount * 1000)} ml`;
  return `${Number(amount.toFixed(2))} ${unit}`;
};
