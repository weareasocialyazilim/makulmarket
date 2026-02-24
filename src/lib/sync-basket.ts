// src/lib/sync-basket.ts
/**
 * Sepet Senkronizasyon Sistemi
 * Mobil cihazlar arasında sepet paylaşımı
 */

import { createClient } from '@supabase/supabase-js';

const supabase = typeof window !== 'undefined'
  ? createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  : null;

export interface SyncBasketItem {
  id: string;
  name: string;
  quantity: number;
  price?: number;
  imageUrl?: string;
  addedAt: number;
}

export interface SyncBasket {
  id: string;
  userId?: string;
  items: SyncBasketItem[];
  totalCost: number;
  createdAt: string;
  updatedAt: string;
}

const LOCAL_STORAGE_KEY = 'makul_basket';

/**
 * Yerel sepete kaydet
 */
export function saveToLocal(basket: SyncBasketItem[]): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(basket));
}

/**
 * Yerel sepeti getir
 */
export function getLocalBasket(): SyncBasketItem[] {
  if (typeof localStorage === 'undefined') return [];

  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

/**
 * Sepete ürün ekle
 */
export function addToBasket(item: Omit<SyncBasketItem, 'addedAt'>): SyncBasketItem[] {
  const basket = getLocalBasket();
  const existing = basket.find(i => i.id === item.id);

  if (existing) {
    existing.quantity += item.quantity || 1;
  } else {
    basket.push({
      ...item,
      addedAt: Date.now()
    });
  }

  saveToLocal(basket);
  return basket;
}

/**
 * Ürün miktarını güncelle
 */
export function updateQuantity(itemId: string, quantity: number): SyncBasketItem[] {
  const basket = getLocalBasket();

  if (quantity <= 0) {
    return removeFromBasket(itemId);
  }

  const item = basket.find(i => i.id === itemId);
  if (item) {
    item.quantity = quantity;
  }

  saveToLocal(basket);
  return basket;
}

/**
 * Ürünü sepetten kaldır
 */
export function removeFromBasket(itemId: string): SyncBasketItem[] {
  const basket = getLocalBasket();
  const filtered = basket.filter(i => i.id !== itemId);
  saveToLocal(filtered);
  return filtered;
}

/**
 * Sepeti temizle
 */
export function clearBasket(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(LOCAL_STORAGE_KEY);
}

/**
 * Sepet toplamını hesapla
 */
export function calculateTotal(): number {
  const basket = getLocalBasket();
  return basket.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);
}

/**
 * Sepet sayısını getir
 */
export function getBasketCount(): number {
  const basket = getLocalBasket();
  return basket.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Sepeti buluta senkronize et
 */
export async function syncToCloud(userId?: string): Promise<boolean> {
  if (!supabase) return false;

  try {
    const basket = getLocalBasket();
    const totalCost = calculateTotal();

    const { error } = await supabase.from('user_baskets').upsert({
      user_id: userId || null,
      items: basket,
      updated_at: new Date().toISOString()
    }, {
      onConflict: userId ? 'user_id' : 'id'
    });

    if (error) {
      console.error('Senkronizasyon hatası:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Senkronizasyon hatası:', error);
    return false;
  }
}

/**
 * Sepeti buluttan çek
 */
export async function fetchFromCloud(userId?: string): Promise<SyncBasketItem[]> {
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from('user_baskets')
      .select('items')
      .eq('user_id', userId || 'anonymous')
      .single();

    if (error || !data) {
      return [];
    }

    const basket = data.items as SyncBasketItem[];
    saveToLocal(basket);
    return basket;
  } catch (error) {
    console.error('Buluttan çekme hatası:', error);
    return [];
  }
}

/**
 * QR kod için sepet verisi oluştur
 */
export function getShareableBasket(): string {
  const basket = getLocalBasket();
  const encoded = btoa(JSON.stringify(basket));
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  return `${baseUrl}/basket?data=${encoded}`;
}

/**
 * QR koddan sepeti yükle
 */
export function loadFromQR(data: string): SyncBasketItem[] {
  try {
    const basket = JSON.parse(atob(data)) as SyncBasketItem[];
    saveToLocal(basket);
    return basket;
  } catch {
    return [];
  }
}
