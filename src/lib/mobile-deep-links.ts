// src/lib/mobile-deep-links.ts
/**
 * Mobil Deep Link Sistemi
 * Market mobil uygulamalarına yönlendirme
 */

export interface ProductItem {
  id: string;
  name: string;
  quantity: number;
}

interface MarketScheme {
  appScheme: string;
  webUrl: string;
  deepLinkTemplate: (items: ProductItem[]) => string;
}

export class MobileDeepLinker {
  // Market mobil uygulama şemaları
  static MARKET_SCHEMES: Record<string, MarketScheme> = {
    migros: {
      appScheme: 'migros://',
      webUrl: 'https://www.migros.com.tr',
      deepLinkTemplate: (items: ProductItem[]) => {
        const itemParams = items.map(item =>
          `product=${encodeURIComponent(item.name)}&quantity=${item.quantity}`
        ).join('&');
        return `migros://basket?${itemParams}`;
      }
    },
    sok: {
      appScheme: 'sokmarket://',
      webUrl: 'https://www.sokmarket.com.tr',
      deepLinkTemplate: (items: ProductItem[]) => {
        const itemIds = items.map(item => item.id).join(',');
        return `sokmarket://cart?items=${itemIds}`;
      }
    },
    a101: {
      appScheme: 'a101://',
      webUrl: 'https://www.a101.com.tr',
      deepLinkTemplate: (items: ProductItem[]) => {
        const itemNames = items.map(item => encodeURIComponent(item.name)).join(',');
        return `a101://sepet?urunler=${itemNames}`;
      }
    },
    carrefour: {
      appScheme: 'carrefoursa://',
      webUrl: 'https://www.carrefoursa.com.tr',
      deepLinkTemplate: (items: ProductItem[]) => {
        const encodedItems = btoa(JSON.stringify(items));
        return `carrefoursa://basket?data=${encodedItems}`;
      }
    }
  };

  // Mobil cihaz mı kontrolü
  static isMobile(): boolean {
    if (typeof window === 'undefined') return false;
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  // Tablet mi kontrolü
  static isTablet(): boolean {
    if (typeof window === 'undefined') return false;
    return /iPad|Android/i.test(navigator.userAgent) && !/Mobile/i.test(navigator.userAgent);
  }

  // Mobil uygulama var mı kontrolü
  static async checkAppInstalled(scheme: string): Promise<boolean> {
    try {
      const response = await fetch(scheme, { method: 'HEAD' });
      return response.ok;
    } catch {
      return false;
    }
  }

  // Deep link oluştur
  static createDeepLink(market: string, items: ProductItem[]): string {
    const scheme = this.MARKET_SCHEMES[market];
    if (scheme) {
      return scheme.deepLinkTemplate(items);
    }
    return '';
  }

  // Web fallback URL oluştur
  static createWebLink(market: string, items: ProductItem[]): string {
    const scheme = this.MARKET_SCHEMES[market];
    if (scheme) {
      const itemIds = items.map(item => item.id).join(',');
      return `${scheme.webUrl}/sepet?items=${itemIds}`;
    }
    return '';
  }

  // Market adını ID'den al
  static getMarketName(marketId: string): string {
    const idToName: Record<string, string> = {
      'migros-istanbul-1': 'migros',
      'sok-istanbul-1': 'sok',
      'a101-istanbul-1': 'a101',
      'carrefour-istanbul-1': 'carrefour'
    };
    return idToName[marketId] || '';
  }

  // Akıllı yönlendirme
  static async redirectToMarket(marketId: string, items: ProductItem[]): Promise<void> {
    const market = this.getMarketName(marketId);
    const deepLink = this.createDeepLink(market, items);
    const webLink = this.createWebLink(market, items);

    if (!deepLink) {
      window.open(webLink, '_blank');
      return;
    }

    // Mobil cihazda deep link dene
    if (this.isMobile() || this.isTablet()) {
      // iOS için try-catch
      try {
        // 1.5 saniye timeout - uygulama açılmazsa web'e yönlendir
        const timeout = setTimeout(() => {
          window.open(webLink, '_blank');
        }, 1500);

        // Deep link'i dene
        window.location.href = deepLink;

        // Sayfa değişmezse timeout temizle
        clearTimeout(timeout);
      } catch (error) {
        // Hata olursa web sitesine git
        window.open(webLink, '_blank');
      }
    } else {
      // Masaüstü - doğrudan web sitesine git
      window.open(webLink, '_blank');
    }
  }

  // Paylaşım verisi oluştur
  static getShareData(marketId: string, items: ProductItem[], totalCost: number, savings: number) {
    const market = this.getMarketName(marketId);
    const webLink = this.createWebLink(market, items);
    const itemNames = items.map(i => i.name).join(', ');

    return {
      title: 'Makul Market Sepetim',
      text: `🛒 ${items.length} ürün - ${totalCost.toFixed(2)} TL\n💰 Tasarruf: ${savings.toFixed(2)} TL\n\n${itemNames}\n\nHemen almak için:`,
      url: webLink
    };
  }
}

// Helper function for basket page
export function getMobileRedirectUrl(marketId: string, items: ProductItem[]): string {
  const market = MobileDeepLinker.getMarketName(marketId);
  return MobileDeepLinker.createWebLink(market, items);
}
