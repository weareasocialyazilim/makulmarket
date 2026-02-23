import type { Market, MarketCategory, RecipeCategory, Product, Recipe, RecipeIngredient, PriceMatrix, Pantry } from './types';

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
  // ─── ANA YEMEKLER ──────────────────────────────────────────────────────────
  {
    id: 'r1',
    title: 'Geleneksel Fırın Köfte ve Patates',
    prepTime: '20 dk', cookTime: '35 dk', baseServings: 4, difficulty: 'Orta', category: 'anayemek', xpReward: 70, isPremium: false,
    image: 'r1',
    description: 'Aile sofralarının vazgeçilmezi, baharatlarla lezzetlendirilmiş tam kıvamında fırın köfte.',
    ingredients: [
      { productId: 'p9', reqAmount: 0.5, reqUnit: 'kg', note: 'Ana malzeme', substitutes: ['p18'] },
      { productId: 'p15', reqAmount: 0.5, reqUnit: 'kg', note: 'Elma dilim doğranmış' },
      { productId: 'p8', reqAmount: 0.2, reqUnit: 'kg', note: 'İnce rendelenmiş soğan' },
      { productId: 'p14', reqAmount: 0.02, reqUnit: 'kg', note: 'Ezilmiş sarımsak' },
      { productId: 'p13', reqAmount: 0.05, reqUnit: 'kg', note: 'Sosu için salça' },
    ],
    steps: [
      'Derin bir kaba kıymayı, rendelenmiş soğanı ve ezilmiş sarımsağı ekleyip yoğurun.',
      'Ceviz büyüklüğünde parçalar koparıp şekil verin.',
      'Patatesleri elma dilimi şeklinde doğrayıp köftelerle birlikte fırın tepsisine dizin.',
      'Salçayı 1 bardak sıcak suyla açın, tepsinin üzerinde gezdirin.',
      'Önceden ısıtılmış 200°C fırında patatesler kızarana kadar pişirin.',
    ]
  },
  {
    id: 'r3',
    title: 'Domatesli Tavuklu Makarna',
    prepTime: '10 dk', cookTime: '25 dk', baseServings: 3, difficulty: 'Kolay', category: 'anayemek', xpReward: 60, isPremium: false,
    image: 'p12',
    description: 'Ev yapımı domates sosuyla lezzetlenen, pratik ve doyurucu tavuklu makarna.',
    ingredients: [
      { productId: 'p12', reqAmount: 0.3, reqUnit: 'kg', note: 'Al dente pişirilmiş' },
      { productId: 'p10', reqAmount: 0.3, reqUnit: 'kg', note: 'Küp doğranmış tavuk göğsü' },
      { productId: 'p13', reqAmount: 0.08, reqUnit: 'kg', note: 'Domates salçası' },
      { productId: 'p8', reqAmount: 0.1, reqUnit: 'kg', note: 'İnce doğranmış soğan' },
      { productId: 'p6', reqAmount: 0.03, reqUnit: 'L', note: 'Kavurma için zeytinyağı', substitutes: ['p5'] },
    ],
    steps: [
      'Makarnayı tuzlu suda al dente pişirip süzün.',
      'Zeytinyağında soğanları kavurun, ardından tavukları ekleyip pişirin.',
      'Salçayı ekleyip 2 dakika kavurun, yarım bardak su ilave edin.',
      'Makarnayı sosuyla karıştırıp 3 dakika daha pişirin.',
    ]
  },

  // ─── PRATİK LEZZETLER ──────────────────────────────────────────────────────
  {
    id: 'r4',
    title: 'Menemen',
    prepTime: '5 dk', cookTime: '12 dk', baseServings: 2, difficulty: 'Pratik', category: 'pratik', xpReward: 50, isPremium: false,
    image: 'p4',
    description: 'Kahvaltının starı, domatesli biberli menemen. Hızlı ve lezzetli.',
    ingredients: [
      { productId: 'p2', reqAmount: 4, reqUnit: 'adet', note: 'Çırpılmış yumurta' },
      { productId: 'p4', reqAmount: 0.3, reqUnit: 'kg', note: 'Küp doğranmış domates' },
      { productId: 'p5', reqAmount: 0.02, reqUnit: 'kg', note: 'Kavurma için', substitutes: ['p6'] },
      { productId: 'p16', reqAmount: 0.005, reqUnit: 'kg', note: 'Tatmak için tuz' },
    ],
    steps: [
      'Tavada tereyağını eritin, domatesleri ekleyip suyunu salana kadar pişirin.',
      'Çırpılmış yumurtaları dökün ve sürekli karıştırarak istediğiniz kıvama getirin.',
      'Tuz ve isteğe göre karabiber ekleyip servis yapın.',
    ]
  },
  {
    id: 'r5',
    title: 'Yumurtalı Patates Kavurması',
    prepTime: '5 dk', cookTime: '15 dk', baseServings: 2, difficulty: 'Pratik', category: 'pratik', xpReward: 55, isPremium: false,
    image: 'p15',
    description: 'Herkesin sevdiği, doyurucu ve çıtır patates kavurması üzerinde yumurta.',
    ingredients: [
      { productId: 'p15', reqAmount: 0.4, reqUnit: 'kg', note: 'Küp doğranmış patates' },
      { productId: 'p2', reqAmount: 2, reqUnit: 'adet', note: 'Üstüne kırılacak' },
      { productId: 'p5', reqAmount: 0.03, reqUnit: 'kg', note: 'Kızartma için', substitutes: ['p6'] },
      { productId: 'p16', reqAmount: 0.005, reqUnit: 'kg', note: 'Tuz' },
    ],
    steps: [
      'Tereyağını kızdırın, küp doğranmış patatesleri ekleyin.',
      'Patatesleri ara ara çevirerek altın rengi olana kadar kavurun.',
      'Yumurtaları üzerine kırın, sarı bozulmadan pişirin ve servis yapın.',
    ]
  },

  // ─── TATLILAR ──────────────────────────────────────────────────────────────
  {
    id: 'r6',
    title: 'Sütlü Pirinç Muhallebisi',
    prepTime: '5 dk', cookTime: '20 dk', baseServings: 4, difficulty: 'Kolay', category: 'tatli', xpReward: 65, isPremium: false,
    image: 'p11',
    description: 'Yoğun kremalı, ev usulü sütlü pirinç muhallebisi. Sadece 3 malzeme!',
    ingredients: [
      { productId: 'p1', reqAmount: 1, reqUnit: 'L', note: 'Tam yağlı süt' },
      { productId: 'p11', reqAmount: 0.08, reqUnit: 'kg', note: 'Yıkanmış pirinç' },
      { productId: 'p20', reqAmount: 0.1, reqUnit: 'kg', note: 'Toz şeker' },
    ],
    steps: [
      'Pirinci sütün içine ekleyin ve orta ateşte, sürekli karıştırarak pişirin.',
      'Pirinçler tamamen yumuşayınca şekeri ekleyin ve 5 dakika daha karıştırın.',
      'Kaselere bölün, oda sıcaklığında soğuyunca buzdolabına kaldırın.',
    ]
  },
  {
    id: 'r7',
    title: 'Kurabiye (Sadece 3 Malzeme)',
    prepTime: '10 dk', cookTime: '15 dk', baseServings: 4, difficulty: 'Kolay', category: 'tatli', xpReward: 75, isPremium: false,
    image: 'p19',
    description: 'Un, tereyağı ve şekerden yapılan nefis, basit ve hızlı kurabiye.',
    ingredients: [
      { productId: 'p19', reqAmount: 0.2, reqUnit: 'kg', note: 'Elenmiş un' },
      { productId: 'p5', reqAmount: 0.1, reqUnit: 'kg', note: 'Oda sıcaklığında tereyağı' },
      { productId: 'p20', reqAmount: 0.06, reqUnit: 'kg', note: 'Toz şeker' },
    ],
    steps: [
      'Tereyağını ve şekeri bir kaba alıp kremamsı olana kadar çırpın.',
      'Unu yavaş yavaş ekleyerek ele gelmeyen bir hamur yoğurun.',
      'Hamurdan ceviz büyüklüğünde parçalar alın, yağlı kağıt kaplı tepsiye dizin.',
      '170°C fırında 12-15 dakika, kenarları hafif sararana kadar pişirin.',
    ]
  },

  // ─── SAĞLIKLI / FİT ────────────────────────────────────────────────────────
  {
    id: 'r2',
    title: 'Yüksek Proteinli Tavuklu Pilav',
    prepTime: '10 dk', cookTime: '20 dk', baseServings: 2, difficulty: 'Kolay', category: 'saglikli', xpReward: 50, isPremium: false,
    image: 'r2',
    description: 'Sporcuların favorisi, düşük yağlı ve yüksek proteinli, tam ölçülü tavuklu pilav.',
    ingredients: [
      { productId: 'p10', reqAmount: 0.4, reqUnit: 'kg', note: 'Kuşbaşı doğranmış' },
      { productId: 'p11', reqAmount: 0.2, reqUnit: 'kg', note: 'Yıkanmış pirinç' },
      { productId: 'p5', reqAmount: 0.05, reqUnit: 'kg', note: 'Kavururken', substitutes: ['p6'] },
      { productId: 'p16', reqAmount: 0.01, reqUnit: 'kg', note: 'Tuz' },
    ],
    steps: [
      'Pirinci sıcak tuzlu suda 15 dakika bekletip süzün.',
      'Tavukları ayrı bir tavada suyunu çekene kadar soteleyin.',
      'Pilav tenceresinde yağı kızdırıp pirinci şeffaflaşana kadar kavurun.',
      'Sıcak su ekleyip kısık ateşte demleyin.',
      'Pilavı tabağa alıp üzerine sotelediğiniz tavukları ekleyin.',
    ]
  },
  {
    id: 'r8',
    title: 'Zeytinyağlı Salata',
    prepTime: '10 dk', cookTime: '0 dk', baseServings: 2, difficulty: 'Pratik', category: 'saglikli', xpReward: 40, isPremium: false,
    image: 'p4',
    description: 'Taze sebzeler ve limon-zeytinyağı sosuyla hazırlanan hafif ve sağlıklı mevsim salatası.',
    ingredients: [
      { productId: 'p4', reqAmount: 0.3, reqUnit: 'kg', note: 'Küp doğranmış domates' },
      { productId: 'p21', reqAmount: 0.3, reqUnit: 'kg', note: 'Doğranmış salatalık' },
      { productId: 'p8', reqAmount: 0.1, reqUnit: 'kg', note: 'Piyaz doğranmış soğan' },
      { productId: 'p6', reqAmount: 0.03, reqUnit: 'L', note: 'Sızma zeytinyağı' },
      { productId: 'p22', reqAmount: 0.05, reqUnit: 'kg', note: 'Taze limon suyu' },
      { productId: 'p16', reqAmount: 0.005, reqUnit: 'kg', note: 'Tuz' },
    ],
    steps: [
      'Tüm sebzeleri doğrayıp derin bir kaba alın.',
      'Zeytinyağı, limon suyu ve tuzu karıştırıp sos yapın.',
      'Sosu salatanın üzerine döküp iyice karıştırın ve servis yapın.',
    ]
  },
  {
    id: 'r9',
    title: 'Peynirli Tost',
    prepTime: '3 dk', cookTime: '5 dk', baseServings: 1, difficulty: 'Pratik', category: 'pratik', xpReward: 30, isPremium: false,
    image: 'p3',
    description: 'Her zaman geçerli, pratik ve lezzetli peynirli tost. Atıştırmalık ya da kahvaltılık.',
    ingredients: [
      { productId: 'p3', reqAmount: 0.06, reqUnit: 'kg', note: '3 dilim peynir' },
      { productId: 'p5', reqAmount: 0.01, reqUnit: 'kg', note: 'Dışı yağlamak için', substitutes: ['p6'] },
    ],
    steps: [
      'Ekmeğin dış yüzeyine tereyağı sürün.',
      'Bir dilim ekmeğin üzerine peynir dilimlerini yerleştirin, diğer dilimi kapatın.',
      'Kısık ateşte tava veya tostu her iki tarafı da altın sarısı olana kadar pişirin.',
    ]
  },
  {
    id: 'r10',
    title: 'Çikolatalı Sufle',
    prepTime: '10 dk', cookTime: '12 dk', baseServings: 2, difficulty: 'Orta', category: 'tatli', xpReward: 120, isPremium: false,
    image: 'p7',
    description: 'Dışı çıtır içi akışkan, restoran kalitesinde çikolatalı sufle. Görmesi bile lüks.',
    ingredients: [
      { productId: 'p7', reqAmount: 0.08, reqUnit: 'kg', note: 'Benmari usulü eritilmiş' },
      { productId: 'p5', reqAmount: 0.04, reqUnit: 'kg', note: 'Tereyağı' },
      { productId: 'p2', reqAmount: 2, reqUnit: 'adet', note: '1 tam + 1 sarısı' },
      { productId: 'p20', reqAmount: 0.03, reqUnit: 'kg', note: 'Toz şeker' },
      { productId: 'p19', reqAmount: 0.02, reqUnit: 'kg', note: 'Bir yemek kaşığı un' },
    ],
    steps: [
      'Çikolatayı ve tereyağını benmari usulü eritip soğutun.',
      'Yumurta ve şekeri köpürene kadar çırpın, çikolata karışımına ekleyin.',
      'Unu yavaşça katlayın, tereyağlanmış kalıplara dökün.',
      '200°C fırında tam 12 dakika pişirin — fırını açmayın!',
      'Hemen sıcak servis yapın.',
    ]
  },
];

export const INITIAL_PANTRY: Pantry = {
  'p6': { date: 'Geçen Ay (Manuel)' },
  'p16': { date: 'Geçen Ay (Manuel)' },
  'p19': { date: 'Geçen Ay (Manuel)' }
};

export const formatAmount = (amount: number, unit: string) => {
  if (unit === 'adet') {
    const val = Math.ceil(amount);
    return `${val} Adet`;
  }
  if (unit === 'kg') {
    if (amount < 0.001) return `< 1 g`;
    if (amount < 1) return `${Math.round(amount * 1000)} g`;
    return `${Number(amount.toFixed(2))} kg`;
  }
  if (unit === 'L') {
    if (amount < 0.001) return `< 1 ml`;
    if (amount < 1) return `${Math.round(amount * 1000)} ml`;
    return `${Number(amount.toFixed(2))} L`;
  }
  return `${Number(amount.toFixed(2))} ${unit}`;
};

/**
 * Malzeme miktarını porsiyona göre akıllıca ölçekler.
 * Baharat, tuz, yağ gibi küçük miktarlar doğrusal değil, kök çarpanı ile artar.
 */
export const getScaledAmount = (ing: RecipeIngredient, multiplier: number): number => {
  // Küçük miktarlı malzemeler (baharat, tuz, yağ vb.) için akıllı ölçekleme
  const isSmallAmount = (ing.reqUnit === 'kg' || ing.reqUnit === 'L') && ing.reqAmount < 0.05;
  const isSmallAdet = ing.reqUnit === 'adet' && ing.reqAmount <= 1;

  if (isSmallAmount || isSmallAdet) {
    // 4 kişiden 8'e çıkınca 2 katı değil, ~1.4 katı (kök çarpanı)
    return ing.reqAmount * Math.sqrt(multiplier);
  }

  // Ana malzemeler için doğrusal ölçekleme
  return ing.reqAmount * multiplier;
};

/**
 * Günlük tarifleri getirir. 03:00 TR saatiyle değişir.
 */
export const getDailyRecipes = (recipes: Recipe[], count: number = 10): Recipe[] => {
  if (recipes.length <= count) return recipes;

  // TR saatiyle 03:00 = UTC 00:00.
  // Dolayısıyla UTC tarihini seed olarak kullanmak yeterlidir.
  const dateStr = new Date().toISOString().split('T')[0];

  // Basit bir hash/seed fonksiyonu
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) - hash) + dateStr.charCodeAt(i);
    hash |= 0;
  }

  // Fisher-Yates shuffle (determinidtik)
  const shuffled = [...recipes];
  for (let i = shuffled.length - 1; i > 0; i--) {
    // Sözde-rastgele sayı (LGC mantığı)
    const j = Math.abs((hash + i) * 16807 % 2147483647) % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, count);
};
