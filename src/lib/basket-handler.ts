// src/lib/basket-handler.ts
/**
 * Sepet Yönetim Sistemi
 * localStorage + Tarayıcı Eklentisi entegrasyonu
 */

const STORAGE_KEY = 'makul_basket';
const EXTENSION_ID = 'makulmarket_extension';

declare global {
  interface Window {
    chrome?: {
      runtime?: {
        sendMessage: (payload: unknown) => void;
      };
    };
  }
}

export interface BasketItem {
  productId: string;
  productName: string;
  quantity: number;
  price?: number;
  addedAt: number;
}

export class BasketHandler {
  /**
   * Sepetteki ürünleri getir
   */
  static getItems(): string[] {
    if (typeof window === 'undefined') return [];

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];

      const items: BasketItem[] = JSON.parse(saved);
      return items.map(item => item.productId);
    } catch {
      return [];
    }
  }

  /**
   * Sepetteki tüm bilgileri getir
   */
  static getFullItems(): BasketItem[] {
    if (typeof window === 'undefined') return [];

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  /**
   * Sepete ürün ekle
   */
  static addProduct(productId: string, productName: string, price?: number): void {
    if (typeof window === 'undefined') return;

    const current = this.getFullItems();
    const existing = current.find(item => item.productId === productId);

    if (existing) {
      existing.quantity += 1;
    } else {
      current.push({
        productId,
        productName,
        quantity: 1,
        price,
        addedAt: Date.now(),
      });
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));

    // Extension'a bildir
    this.sendToExtension(this.getItems());
  }

  /**
   * Ürün miktarını güncelle
   */
  static updateQuantity(productId: string, quantity: number): void {
    if (typeof window === 'undefined') return;

    const current = this.getFullItems();
    const item = current.find(i => i.productId === productId);

    if (item) {
      if (quantity <= 0) {
        this.removeProduct(productId);
      } else {
        item.quantity = quantity;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
        this.sendToExtension(this.getItems());
      }
    }
  }

  /**
   * Ürünü sepetten kaldır
   */
  static removeProduct(productId: string): void {
    if (typeof window === 'undefined') return;

    const current = this.getFullItems();
    const filtered = current.filter(item => item.productId !== productId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));

    this.sendToExtension(this.getItems());
  }

  /**
   * Sepeti temizle
   */
  static clear(): void {
    if (typeof window === 'undefined') return;

    localStorage.removeItem(STORAGE_KEY);
    this.sendToExtension([]);
  }

  /**
   * Sepetteki toplam ürün sayısı
   */
  static getTotalCount(): number {
    const items = this.getFullItems();
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }

  /**
   * Tarayıcı eklentisine sepet verilerini gönder
   */
  static sendToExtension(items: string[]): void {
    if (typeof window === 'undefined') return;

    try {
      // Chrome extension API kontrolü
      if (typeof window !== 'undefined' && window.chrome?.runtime) {
        window.chrome.runtime.sendMessage({
          action: 'SET_BASKET_ITEMS',
          items: items,
          timestamp: Date.now(),
        });
      }

      // Alternative: Broadcast Channel ile bildirim
      const channel = new BroadcastChannel('makul_basket_channel');
      channel.postMessage({
        type: 'BASKET_UPDATED',
        items: items,
      });
    } catch (e) {
      // Extension yoksa sessizce devam et
      console.log('Basket extension not available');
    }
  }

  /**
   * Sepetten ürün çıkarıldığında bildirim
   */
  static onBasketChange(callback: (items: BasketItem[]) => void): () => void {
    if (typeof window === 'undefined') return () => {};

    const channel = new BroadcastChannel('makul_basket_channel');

    const handler = (event: MessageEvent) => {
      if (event.data?.type === 'BASKET_UPDATED') {
        callback(this.getFullItems());
      }
    };

    channel.addEventListener('message', handler);

    // Cleanup fonksiyonu döndür
    return () => {
      channel.removeEventListener('message', handler);
      channel.close();
    };
  }

  /**
   * URL parametresinden sepet items'larını al (paylaşım için)
   */
  static getItemsFromUrl(): string[] {
    if (typeof window === 'undefined') return [];

    const params = new URLSearchParams(window.location.search);
    const itemsParam = params.get('items');

    if (itemsParam) {
      return itemsParam.split(',').filter(Boolean);
    }

    return [];
  }

  /**
   * Sepeti URL olarak paylaşılabilir hale getir
   */
  static getShareUrl(): string {
    const items = this.getItems();
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

    if (items.length === 0) {
      return `${baseUrl}/basket`;
    }

    return `${baseUrl}/basket?items=${items.join(',')}`;
  }
}

/**
 * Sepet değişikliklerini dinlemek için hook benzeri fonksiyon
 */
export function useBasketSync(callback: (count: number) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  // İlk değeri ayarla
  callback(BasketHandler.getTotalCount());

  // Değişiklikleri dinle
  const unsubscribe = BasketHandler.onBasketChange((items) => {
    const total = items.reduce((sum, item) => sum + item.quantity, 0);
    callback(total);
  });

  // Storage değişikliklerini de dinle
  const handleStorageChange = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      callback(BasketHandler.getTotalCount());
    }
  };

  window.addEventListener('storage', handleStorageChange);

  // Cleanup
  return () => {
    unsubscribe();
    window.removeEventListener('storage', handleStorageChange);
  };
}
