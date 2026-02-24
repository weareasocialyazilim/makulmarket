// src/lib/fallback-data.ts
/**
 * Yedek Veri Sistemi - Scraping başarısız olursa kullanılacak veriler
 */

export const FALLBACK_PRICES: Record<string, Record<string, number>> = {
  'sok': {
    'Pınar Süt 1L': 22.90,
    'Sütaş Süt 1L': 23.50,
    'Domates 1kg': 18.50,
    'Salatalık 1kg': 16.80,
    'Patates 1kg': 14.00,
    'Soğan 1kg': 12.00,
    'Elma 1kg': 15.00,
    'Muz 1kg': 28.00,
    'Yumurta 10lu': 25.00,
    'Ekmek': 12.00,
    'Makarna 500g': 18.00,
  },
  'a101': {
    'Pınar Süt 1L': 22.50,
    'Sütaş Süt 1L': 23.00,
    'Domates 1kg': 17.90,
    'Salatalık 1kg': 15.90,
    'Patates 1kg': 13.50,
    'Soğan 1kg': 11.50,
    'Elma 1kg': 14.50,
    'Muz 1kg': 27.00,
    'Yumurta 10lu': 24.50,
    'Ekmek': 11.50,
    'Makarna 500g': 17.50,
  },
  'migros': {
    'Pınar Süt 1L': 24.50,
    'Sütaş Süt 1L': 24.90,
    'Domates 1kg': 21.00,
    'Salatalık 1kg': 18.50,
    'Patates 1kg': 16.00,
    'Soğan 1kg': 14.00,
    'Elma 1kg': 18.00,
    'Muz 1kg': 32.00,
    'Yumurta 10lu': 28.00,
    'Ekmek': 15.00,
    'Makarna 500g': 22.00,
  },
  'carrefour': {
    'Pınar Süt 1L': 24.00,
    'Sütaş Süt 1L': 23.80,
    'Domates 1kg': 20.00,
    'Salatalık 1kg': 17.50,
    'Patates 1kg': 15.00,
    'Soğan 1kg': 13.00,
    'Elma 1kg': 16.50,
    'Muz 1kg': 30.00,
    'Yumurta 10lu': 26.50,
    'Ekmek': 14.00,
    'Makarna 500g': 20.00,
  }
};

export interface FallbackProduct {
  id: string;
  name: string;
  price: number;
  market: string;
  lastUpdated: string;
}

/**
 * Ürün adına göre yedek fiyat bulur
 */
export function getFallbackPrice(productName: string, market: string): number | null {
  const prices = FALLBACK_PRICES[market];

  if (!prices) return null;

  // Ürün adını normalize et
  const normalized = productName.toLowerCase().replace(/[^a-z0-9ğüşöç]/g, '');

  for (const [key, price] of Object.entries(prices)) {
    const keyNormalized = key.toLowerCase().replace(/[^a-z0-9ğüşöç]/g, '');

    // Tam eşleşme veya kısmi eşleşme
    if (normalized.includes(keyNormalized) || keyNormalized.includes(normalized)) {
      return price;
    }
  }

  return null;
}

/**
 * Tüm yedek fiyatları döndürür
 */
export function getAllFallbackPrices(): Record<string, Record<string, number>> {
  return FALLBACK_PRICES;
}

/**
 * Marketin yedek fiyatlarını döndürür
 */
export function getMarketFallbackPrices(market: string): Record<string, number> | null {
  return FALLBACK_PRICES[market] || null;
}

/**
 * Fiyatın yedek olup olmadığını kontrol eder
 */
export function isFallbackPrice(price: number, productName: string, market: string): boolean {
  const fallbackPrice = getFallbackPrice(productName, market);

  if (!fallbackPrice) return false;

  // %10 tolerans ile kontrol
  const diff = Math.abs(price - fallbackPrice) / fallbackPrice;
  return diff < 0.1;
}

/**
 * Yedek veri kullanılıyor mu kontrolü için flag
 */
export function shouldUseFallback(): boolean {
  // Son scraping zamanını kontrol et
  const lastScrape = localStorage.getItem('last_scrape_time');
  if (!lastScrape) return true;

  const hoursSinceLastScrape = (Date.now() - parseInt(lastScrape)) / (1000 * 60 * 60);

  // 2 saatten eski ise yedek kullan
  return hoursSinceLastScrape > 2;
}

/**
 * Son scraping zamanını kaydet
 */
export function updateLastScrapeTime(): void {
  localStorage.setItem('last_scrape_time', Date.now().toString());
}
