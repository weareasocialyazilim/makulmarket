// src/lib/ai/qwen-enhancer.ts

interface Product {
  id: string;
  name: string;
  price?: number;
}

/**
 * AI yanıtlarına otomatik sepet bağlantısı ekler
 */
export function enhanceAIResponse(response: string, products: Product[] = []): string {
  // Zaten sepet linki varsa tekrar ekleme
  if (response.includes('Sepeti')) {
    return response;
  }

  // Ürün ID'lerini al
  const productIds = products.map(p => p.id).join(',');

  if (productIds) {
    const basketLink = `\n\n[🛒 Sepeti Otomatik Doldur](https://www.makulmarket.com/basket?items=${productIds})`;
    return response + basketLink;
  }

  return response;
}

/**
 * Basit ürün önerisi oluşturur
 */
export function generateSimpleProductSuggestion(category: string): Product[] {
  const productMap: Record<string, Product[]> = {
    'sut': [
      { id: 'sut-pin-1l', name: 'Pınar Süt 1L', price: 24.5 },
      { id: 'sut-sut-1l', name: 'Sütaş Süt 1L', price: 23.8 },
    ],
    'ekmek': [
      { id: 'ekmek-beyaz', name: 'Beyaz Ekmek', price: 12 },
    ],
    'yumurta': [
      { id: 'yumurta-10', name: 'Yumurta 10\'lu', price: 25 },
    ],
    'sebze': [
      { id: 'domates-1kg', name: 'Domates 1kg', price: 18.5 },
      { id: 'biber-yesil-1kg', name: 'Yeşil Biber 1kg', price: 19.5 },
    ],
    'meyve': [
      { id: 'elma-starking-1kg', name: 'Elma Starking 1kg', price: 15 },
    ],
  };

  return productMap[category] || [];
}

/**
 * Bütçeye göre ürün listesi oluşturur
 */
export function generateBudgetList(budget: number): Product[] {
  const allProducts: Product[] = [
    { id: 'sut-pin-1l', name: 'Pınar Süt 1L', price: 24.5 },
    { id: 'ekmek-beyaz', name: 'Beyaz Ekmek', price: 12 },
    { id: 'yumurta-10', name: 'Yumurta 10\'lu', price: 25 },
    { id: 'elma-starking-1kg', name: 'Elma 1kg', price: 15 },
    { id: 'domates-1kg', name: 'Domates 1kg', price: 18.5 },
  ];

  const selected: Product[] = [];
  let remaining = budget;

  for (const product of allProducts) {
    if (product.price && product.price <= remaining) {
      selected.push(product);
      remaining -= product.price;
    }
  }

  return selected;
}

/**
 * Sepet URL'i oluşturur
 */
export function createBasketUrl(productIds: string[]): string {
  return `https://www.makulmarket.com/basket?items=${productIds.join(',')}`;
}
