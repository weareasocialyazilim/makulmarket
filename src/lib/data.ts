import type { Market, MarketCategory, RecipeCategory, Product, Recipe, PriceMatrix, Pantry } from './types';

export const MARKETS: Market[] = [
  { id: 'm1', name: 'Getir', color: 'bg-purple-600', textColor: 'text-purple-700', deliveryFee: 29.90, minOrder: 150, logo: 'G', url: 'https://getir.com' },
  { id: 'm2', name: 'Migros', color: 'bg-orange-500', textColor: 'text-orange-600', deliveryFee: 39.90, minOrder: 250, logo: 'M', url: 'https://www.migros.com.tr' },
  { id: 'm3', name: 'Şok', color: 'bg-red-600', textColor: 'text-red-700', deliveryFee: 14.90, minOrder: 150, logo: 'Ş', url: 'https://www.sokmarket.com.tr' },
  { id: 'm4', name: 'A101', color: 'bg-blue-800', textColor: 'text-blue-900', deliveryFee: 19.90, minOrder: 200, logo: 'A', url: 'https://www.a101.com.tr' },
  { id: 'm5', name: 'CarrefourSA', color: 'bg-red-700', textColor: 'text-red-800', deliveryFee: 34.90, minOrder: 300, logo: 'C', url: 'https://www.carrefoursa.com' },
  { id: 'm6', name: 'Bizim Toptan', color: 'bg-blue-500', textColor: 'text-blue-600', deliveryFee: 49.90, minOrder: 500, logo: 'B', url: 'https://www.bizimtoptan.com.tr' },
  { id: 'm7', name: 'Anpa Gross', color: 'bg-green-600', textColor: 'text-green-700', deliveryFee: 24.90, minOrder: 200, logo: 'An', url: 'https://www.anpagross.com' },
  { id: 'm8', name: 'File', color: 'bg-gray-700', textColor: 'text-gray-800', deliveryFee: 29.90, minOrder: 250, logo: 'F', url: 'https://www.file.com.tr' },
  { id: 'm9', name: 'Kim Market', color: 'bg-yellow-500', textColor: 'text-yellow-600', deliveryFee: 22.90, minOrder: 180, logo: 'K', url: 'https://www.kimmarket.com' },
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

const FALLBACK_PRODUCT: Product = { id: 'p_fallback', name: 'Ürün Bulunamadı', volume: '', baseAmount: 1, unitType: 'adet', category: '', image: 'p1', tag: null, tagColor: null, description: '', nutrition: null };

export const getSafeProduct = (products: Product[], id: string): Product => {
  if (!products || products.length === 0) return FALLBACK_PRODUCT;
  const found = products.find(p => p.id === id);
  return found || FALLBACK_PRODUCT;
};

export const STATIC_RECIPES: Recipe[] = [
  {
    id: 'r1', 
    title: 'Geleneksel Fırın Köfte ve Patates', 
    prepTime: '20 dk', cookTime: '35 dk', baseServings: 4, difficulty: 'Orta', category: 'anayemek', xpReward: 70, isPremium: false,
    image: 'r1',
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
    image: 'r2',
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

export const formatAmount = (amount: number, unit: string) => {
  if (unit === 'adet') return `${Math.ceil(amount)} Adet`;
  if (unit === 'kg' && amount < 1) return `${Math.round(amount * 1000)} g`;
  if (unit === 'L' && amount < 1) return `${Math.round(amount * 1000)} ml`;
  return `${Number(amount.toFixed(2))} ${unit}`;
};
