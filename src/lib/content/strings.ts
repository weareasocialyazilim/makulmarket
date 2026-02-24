// src/lib/content/strings.ts
/**
 * Akıllı Metin Sistemi
 * 2026 Standardı - Dinamik ve Bağlamsal
 */

export const CONTENT_STRINGS = {
  // Hero Section
  hero: {
    title: "En Ucuz Marketi Tek Tıkta Bul",
    subtitle: "Gerçek zamanlı fiyat karşılaştırması ile alışverişini %30 daha akıllıca yap.",
    searchPlaceholder: "Süt, domates, ekmek...",
    searchButton: "Fiyatları Karşılaştır"
  },

  // Ürün Kartları
  productCard: {
    savingsBadge: (percentage: number) => `%${percentage} tasarruf`,
    bestPrice: (price: number) => `${price.toFixed(2)} TL`,
    comparePrices: "Fiyatları Karşılaştır",
    buyBest: "En Ucuzu Al",
    unitPrice: (unitPrice: string) => `(${unitPrice})`
  },

  // Sepet
  basket: {
    title: "Akıllı Sepet",
    subtitle: "Hangi markette toplamda en ucuz alabileceğini gösteriyoruz.",
    singleMarket: (market: string, total: number) =>
      `${market} marketinden ${total.toFixed(2)} TL'ye alabilirsin.`,
    multiMarket: (savings: number) =>
      `Farklı marketlerden alarak ${savings.toFixed(2)} TL tasarruf edebilirsin.`,
    addToCart: "Sepete Ekle",
    checkout: "Alışverişi Tamamla"
  },

  // Hatalar & Durumlar
  errors: {
    noProducts: "Ürün bulunamadı. Başka bir arama deneyin.",
    loading: "Fiyatlar karşılaştırılıyor...",
    networkError: "Bağlantı hatası. İnternet bağlantınızı kontrol edin."
  },

  // Microcopy (Butonlar, Etiketler)
  microcopy: {
    fresh: "Taze",
    organic: "Organik",
    popular: "Popüler",
    trending: "Trend",
    new: "Yeni",
    sale: "İndirim",
    freeShipping: "Ücretsiz Kargo",
    inStock: "Stokta",
    outOfStock: "Tükendi"
  }
};

// Dinamik metin fonksiyonları
export const formatProductName = (name: string): string => {
  // Fazla kelimeyi kısalt, sadeleştir
  const words = name.split(' ');
  if (words.length > 4) {
    return words.slice(0, 4).join(' ') + '...';
  }
  return name;
};

export const createSEOProductTitle = (productName: string): string => {
  return `${productName} Fiyatları | En Ucuz Market - Makul Market`;
};

export const createSEOProductDescription = (productName: string, minPrice: number, maxPrice: number): string => {
  return `${productName} fiyatları ${minPrice.toFixed(2)} TL ile ${maxPrice.toFixed(2)} TL arasında değişiyor. En ucuz ${productName} fiyatını hemen karşılaştırın!`;
};

// Türkçe formatlamalar
export const formatPrice = (price: number, currency = 'TL'): string => {
  return `${price.toFixed(2)} ${currency}`;
};

export const formatPercentage = (value: number): string => {
  return `%${Math.round(value)}`;
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
};
