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
  {
    id: 'r1',
    title: 'İtalyan Arrabbiata Penne',
    prepTime: '10 dk', cookTime: '18 dk', baseServings: 2, difficulty: 'Pratik', category: 'anayemek', xpReward: 90, isPremium: false,
    image: 'p12',
    description: 'İtalya esintili, acı domates soslu penne makarna.',
    ingredients: [
      { productId: 'p12', reqAmount: 0.25, reqUnit: 'kg', note: 'Penne makarna' },
      { productId: 'p13', reqAmount: 0.06, reqUnit: 'kg', note: 'Domates bazlı sos' },
      { productId: 'p14', reqAmount: 0.015, reqUnit: 'kg', note: 'Sarımsak aroması' },
      { productId: 'p6', reqAmount: 0.02, reqUnit: 'L', note: 'Sızma zeytinyağı' },
    ],
    steps: [
      'Makarnayı tuzlu suda diri kıvamda haşlayın.',
      'Tavada zeytinyağı ve sarımsağı kısa süre çevirin.',
      'Salça bazını ekleyip biraz suyla açın.',
      'Makarnayı sosla birleştirip sıcak servis edin.',
    ]
  },
  {
    id: 'r2',
    title: 'Japon Teriyaki Tavuk Pirinç Bowl',
    prepTime: '12 dk', cookTime: '20 dk', baseServings: 2, difficulty: 'Kolay', category: 'anayemek', xpReward: 95, isPremium: false,
    image: 'p10',
    description: 'Japon mutfağından ilhamlı parlak soslu tavuk ve pirinç kasesi.',
    ingredients: [
      { productId: 'p10', reqAmount: 0.35, reqUnit: 'kg', note: 'Küp doğranmış tavuk' },
      { productId: 'p11', reqAmount: 0.18, reqUnit: 'kg', note: 'Bowl tabanı için pirinç' },
      { productId: 'p8', reqAmount: 0.08, reqUnit: 'kg', note: 'İnce doğranmış soğan' },
      { productId: 'p6', reqAmount: 0.015, reqUnit: 'L', note: 'Soteleme için yağ' },
    ],
    steps: [
      'Pirinci ayrı tencerede yumuşak kıvamda pişirin.',
      'Soğanı yağda çevirip tavukları ekleyin.',
      'Az su ve salça dokunuşuyla parlak bir sos oluşturun.',
      'Pirincin üzerine tavuğu alıp kâse şeklinde servis edin.',
    ]
  },
  {
    id: 'r3',
    title: 'Tay Stili Kremalı Sebzeli Noodle',
    prepTime: '10 dk', cookTime: '16 dk', baseServings: 2, difficulty: 'Pratik', category: 'anayemek', xpReward: 88, isPremium: false,
    image: 'p12',
    description: 'Tay esintili süt bazlı yumuşak sosla hazırlanan sebzeli noodle tabağı.',
    ingredients: [
      { productId: 'p12', reqAmount: 0.22, reqUnit: 'kg', note: 'Noodle yerine ince makarna' },
      { productId: 'p1', reqAmount: 0.2, reqUnit: 'L', note: 'Kremamsı baz' },
      { productId: 'p4', reqAmount: 0.2, reqUnit: 'kg', note: 'Taze domates' },
      { productId: 'p8', reqAmount: 0.08, reqUnit: 'kg', note: 'Soğan aroması' },
    ],
    steps: [
      'Makarnayı kısa süre haşlayıp süzün.',
      'Soğan ve domatesi tavada yumuşatın.',
      'Sütü ekleyip hafif koyulaşana kadar pişirin.',
      'Makarnayı sosa alıp 2 dakika birlikte çevirin.',
    ]
  },
  {
    id: 'r4',
    title: 'Meksika Fajita Tavuk Bowl',
    prepTime: '14 dk', cookTime: '18 dk', baseServings: 2, difficulty: 'Kolay', category: 'anayemek', xpReward: 96, isPremium: false,
    image: 'p10',
    description: 'Meksika ruhunu taşıyan, baharatlı tavuk ve domatesli bowl.',
    ingredients: [
      { productId: 'p10', reqAmount: 0.3, reqUnit: 'kg', note: 'Şerit kesilmiş tavuk' },
      { productId: 'p4', reqAmount: 0.25, reqUnit: 'kg', note: 'Domates küpleri' },
      { productId: 'p8', reqAmount: 0.08, reqUnit: 'kg', note: 'Soğan' },
      { productId: 'p11', reqAmount: 0.16, reqUnit: 'kg', note: 'Bowl için pirinç' },
    ],
    steps: [
      'Pirinci haşlayıp dinlendirin.',
      'Tavuğu yüksek ateşte soğanla birlikte soteleyin.',
      'Domates ve baharat ekleyip kısa süre çevirin.',
      'Pirinç üstüne fajita karışımını paylaştırın.',
    ]
  },
  {
    id: 'r5',
    title: 'Hint Tikka Masala Pirinç Tabağı',
    prepTime: '12 dk', cookTime: '24 dk', baseServings: 3, difficulty: 'Orta', category: 'anayemek', xpReward: 102, isPremium: false,
    image: 'p10',
    description: 'Hint mutfağına göz kırpan yoğun soslu tavuk ve pirinç uyumu.',
    ingredients: [
      { productId: 'p10', reqAmount: 0.35, reqUnit: 'kg', note: 'Ana protein' },
      { productId: 'p13', reqAmount: 0.07, reqUnit: 'kg', note: 'Masala tabanı' },
      { productId: 'p1', reqAmount: 0.18, reqUnit: 'L', note: 'Sos kıvamı için' },
      { productId: 'p11', reqAmount: 0.2, reqUnit: 'kg', note: 'Servis pirinci' },
    ],
    steps: [
      'Pirinci ayrı tencerede pişirin.',
      'Tavuğu mühürleyip kenara alın.',
      'Salça ve sütle yoğun bir sos hazırlayın.',
      'Tavuğu sosa geri ekleyip pirinçle servis edin.',
    ]
  },
  {
    id: 'r6',
    title: 'Çin Usulü Wok Makarna',
    prepTime: '8 dk', cookTime: '12 dk', baseServings: 2, difficulty: 'Pratik', category: 'pratik', xpReward: 84, isPremium: false,
    image: 'p12',
    description: 'Çin wok tekniğinden ilhamla hızlıca hazırlanan aromatik makarna.',
    ingredients: [
      { productId: 'p12', reqAmount: 0.22, reqUnit: 'kg', note: 'Wok için haşlanmış makarna' },
      { productId: 'p8', reqAmount: 0.07, reqUnit: 'kg', note: 'Soğan' },
      { productId: 'p14', reqAmount: 0.01, reqUnit: 'kg', note: 'Sarımsak' },
      { productId: 'p6', reqAmount: 0.02, reqUnit: 'L', note: 'Yüksek ısı yağı' },
    ],
    steps: [
      'Makarnayı kısa haşlayıp süzün.',
      'Wok tavada yağ, soğan ve sarımsağı yüksek ateşte çevirin.',
      'Makarnayı ekleyip hızlıca karıştırın.',
      'Tuzlayıp bekletmeden servis edin.',
    ]
  },
  {
    id: 'r7',
    title: 'Kore Bulgogi Stili Tavuk',
    prepTime: '10 dk', cookTime: '18 dk', baseServings: 2, difficulty: 'Kolay', category: 'anayemek', xpReward: 94, isPremium: false,
    image: 'p10',
    description: 'Kore tarzı karamelize soğan ve tavukla hazırlanmış güçlü lezzet.',
    ingredients: [
      { productId: 'p10', reqAmount: 0.32, reqUnit: 'kg', note: 'İnce kesim tavuk' },
      { productId: 'p8', reqAmount: 0.12, reqUnit: 'kg', note: 'Soğan şeritleri' },
      { productId: 'p13', reqAmount: 0.04, reqUnit: 'kg', note: 'Sos tabanı' },
      { productId: 'p11', reqAmount: 0.15, reqUnit: 'kg', note: 'Yanına pirinç' },
    ],
    steps: [
      'Pirinci haşlayıp demlemeye bırakın.',
      'Tavuk ve soğanı tavada yüksek ateşte soteleyin.',
      'Salça bazını az suyla açıp tavaya ekleyin.',
      'Parlak kıvam alınca pirinçle servis edin.',
    ]
  },
  {
    id: 'r8',
    title: 'İspanyol Patatas Bravas Yumurta',
    prepTime: '10 dk', cookTime: '20 dk', baseServings: 2, difficulty: 'Pratik', category: 'pratik', xpReward: 86, isPremium: false,
    image: 'p15',
    description: 'İspanya sokak lezzetlerinden ilhamla acılı patates ve yumurta tabağı.',
    ingredients: [
      { productId: 'p15', reqAmount: 0.45, reqUnit: 'kg', note: 'Küp kesilmiş patates' },
      { productId: 'p2', reqAmount: 2, reqUnit: 'adet', note: 'Üst için yumurta' },
      { productId: 'p13', reqAmount: 0.05, reqUnit: 'kg', note: 'Bravas sosu' },
      { productId: 'p6', reqAmount: 0.03, reqUnit: 'L', note: 'Kızartma için' },
    ],
    steps: [
      'Patatesleri dışı çıtır olana kadar kızartın.',
      'Salçayı az suyla açıp hızlı bir sos hazırlayın.',
      'Patatesleri sosla buluşturun.',
      'Üzerine yumurta ekleyip sıcak servis edin.',
    ]
  },
  {
    id: 'r9',
    title: 'Fransız Kremalı Patates Graten',
    prepTime: '12 dk', cookTime: '28 dk', baseServings: 3, difficulty: 'Orta', category: 'anayemek', xpReward: 97, isPremium: false,
    image: 'p15',
    description: 'Fransız mutfağından fırınlanmış kremamsı patates katları.',
    ingredients: [
      { productId: 'p15', reqAmount: 0.55, reqUnit: 'kg', note: 'İnce dilim patates' },
      { productId: 'p1', reqAmount: 0.25, reqUnit: 'L', note: 'Kremamsı süt tabanı' },
      { productId: 'p3', reqAmount: 0.1, reqUnit: 'kg', note: 'Üst için peynir' },
      { productId: 'p16', reqAmount: 0.006, reqUnit: 'kg', note: 'Tuz dengesi' },
    ],
    steps: [
      'Patatesleri ince dilimleyip tepsiye kat kat dizin.',
      'Süt ve tuzu çırpıp tepsiye gezdirin.',
      'Peyniri üzerine serpiştirin.',
      'Fırında yumuşayıp kızarana kadar pişirin.',
    ]
  },
  {
    id: 'r10',
    title: 'Yunan Limonlu Tavuk Salata Bowl',
    prepTime: '10 dk', cookTime: '14 dk', baseServings: 2, difficulty: 'Kolay', category: 'saglikli', xpReward: 82, isPremium: false,
    image: 'p10',
    description: 'Yunan mutfağı dokunuşlu limonlu tavuk ve taze sebze kasesi.',
    ingredients: [
      { productId: 'p10', reqAmount: 0.28, reqUnit: 'kg', note: 'Izgara tavuk' },
      { productId: 'p4', reqAmount: 0.2, reqUnit: 'kg', note: 'Domates' },
      { productId: 'p21', reqAmount: 0.2, reqUnit: 'kg', note: 'Salatalık' },
      { productId: 'p22', reqAmount: 0.04, reqUnit: 'kg', note: 'Limon suyu' },
    ],
    steps: [
      'Tavuğu tavada kızartıp dinlendirin.',
      'Domates ve salatalığı iri doğrayın.',
      'Limon suyu ve zeytinyağını karıştırın.',
      'Tüm malzemeleri bowl formunda birleştirin.',
    ]
  },
  {
    id: 'r11',
    title: 'Lübnan Esintili Serin Yoğurtlu Bowl',
    prepTime: '8 dk', cookTime: '8 dk', baseServings: 2, difficulty: 'Pratik', category: 'saglikli', xpReward: 76, isPremium: false,
    image: 'p17',
    description: 'Lübnan etkili yoğurt sosu ve sebze dokusuyla hafif bowl.',
    ingredients: [
      { productId: 'p17', reqAmount: 0.3, reqUnit: 'kg', note: 'Yoğurt baz' },
      { productId: 'p21', reqAmount: 0.2, reqUnit: 'kg', note: 'Salatalık' },
      { productId: 'p4', reqAmount: 0.15, reqUnit: 'kg', note: 'Domates' },
      { productId: 'p14', reqAmount: 0.01, reqUnit: 'kg', note: 'Sarımsak dokunuşu' },
    ],
    steps: [
      'Yoğurdu sarımsak ve tuzla karıştırın.',
      'Sebzeleri küçük küpler halinde doğrayın.',
      'Yoğurtlu sosu sebzelerle birleştirin.',
      'Soğuk şekilde servis edin.',
    ]
  },
  {
    id: 'r12',
    title: 'Fas Baharatlı Tavuk Pirinç Pilaf',
    prepTime: '12 dk', cookTime: '22 dk', baseServings: 3, difficulty: 'Orta', category: 'anayemek', xpReward: 101, isPremium: false,
    image: 'p10',
    description: 'Fas mutfağı ruhunda baharatlı tavuk ve aromatik pirinç tabağı.',
    ingredients: [
      { productId: 'p10', reqAmount: 0.35, reqUnit: 'kg', note: 'Baharatlanmış tavuk' },
      { productId: 'p11', reqAmount: 0.22, reqUnit: 'kg', note: 'Pilaf için pirinç' },
      { productId: 'p8', reqAmount: 0.09, reqUnit: 'kg', note: 'Soğan tabanı' },
      { productId: 'p6', reqAmount: 0.02, reqUnit: 'L', note: 'Zeytinyağı' },
    ],
    steps: [
      'Soğanı yağda yumuşatın.',
      'Tavukları ekleyip renk aldırın.',
      'Pirinci ayrı pişirip tavukla buluşturun.',
      'Kısa dinlendirip servis edin.',
    ]
  },
  {
    id: 'r13',
    title: 'Amerikan Mac and Cheese Fusion',
    prepTime: '9 dk', cookTime: '14 dk', baseServings: 2, difficulty: 'Pratik', category: 'pratik', xpReward: 83, isPremium: false,
    image: 'p12',
    description: 'Amerikan klasiklerinden ilhamlı bol peynirli kremamsı makarna.',
    ingredients: [
      { productId: 'p12', reqAmount: 0.24, reqUnit: 'kg', note: 'Kısa makarna' },
      { productId: 'p3', reqAmount: 0.12, reqUnit: 'kg', note: 'Eriyen peynir' },
      { productId: 'p1', reqAmount: 0.2, reqUnit: 'L', note: 'Sos için süt' },
      { productId: 'p5', reqAmount: 0.02, reqUnit: 'kg', note: 'Parlaklık için' },
    ],
    steps: [
      'Makarnayı haşlayıp süzün.',
      'Tencerede süt, tereyağı ve peyniri eritip sos yapın.',
      'Makarnayı sosa alıp yoğun kıvam verin.',
      'Sıcak ve kremamsı şekilde servis edin.',
    ]
  },
  {
    id: 'r14',
    title: 'Vietnam Esintili Taze Tavuklu Bowl',
    prepTime: '11 dk', cookTime: '12 dk', baseServings: 2, difficulty: 'Kolay', category: 'saglikli', xpReward: 79, isPremium: false,
    image: 'p10',
    description: 'Vietnam tarzı hafif, taze ve dengeli sebzeli tavuk kasesi.',
    ingredients: [
      { productId: 'p10', reqAmount: 0.26, reqUnit: 'kg', note: 'İnce dilim tavuk' },
      { productId: 'p21', reqAmount: 0.2, reqUnit: 'kg', note: 'Salatalık' },
      { productId: 'p4', reqAmount: 0.18, reqUnit: 'kg', note: 'Domates' },
      { productId: 'p22', reqAmount: 0.03, reqUnit: 'kg', note: 'Limon dengesi' },
    ],
    steps: [
      'Tavuğu hızlıca soteleyin.',
      'Sebzeleri ince doğrayın.',
      'Limon ve tuzla hafif bir sos hazırlayın.',
      'Malzemeleri bowl şeklinde bir araya getirin.',
    ]
  },
  {
    id: 'r15',
    title: 'Brezilya Tropik Sütlü Pirinç Tatlısı',
    prepTime: '8 dk', cookTime: '20 dk', baseServings: 4, difficulty: 'Kolay', category: 'tatli', xpReward: 92, isPremium: false,
    image: 'p11',
    description: 'Brezilya esintili, süt ve pirinçle hazırlanan modern tatlı kasesi.',
    ingredients: [
      { productId: 'p1', reqAmount: 1, reqUnit: 'L', note: 'Süt tabanı' },
      { productId: 'p11', reqAmount: 0.1, reqUnit: 'kg', note: 'Pirinç' },
      { productId: 'p20', reqAmount: 0.08, reqUnit: 'kg', note: 'Şeker' },
      { productId: 'p17', reqAmount: 0.1, reqUnit: 'kg', note: 'Kremamsı dokunuş' },
    ],
    steps: [
      'Pirinci sütle birlikte orta ateşte pişirin.',
      'Şeker ekleyip kıvam alana kadar karıştırın.',
      'Son aşamada yoğurtla dokuyu dengeleyin.',
      'Soğutup kâselerde servis edin.',
    ]
  },
];

export const INITIAL_PANTRY: Pantry = {};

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
 * Günlük tarifleri getirir. Her gün farklı sıra üretir.
 */
export const getDailyRecipes = (recipes: Recipe[], count: number = 15): Recipe[] => {
  if (recipes.length === 0) return [];

  // UTC tarihini seed olarak kullanarak günlük deterministik sıra üret.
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

  return shuffled.slice(0, Math.min(count, shuffled.length));
};
