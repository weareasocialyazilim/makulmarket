// src/lib/optimizer.ts

export interface ProductPrice {
  productId: string;
  productName: string;
  marketId: string;
  marketName: string;
  price: number;
  unitPrice?: string; // "12.50 TL/kg"
  deliveryTimeMin: number;
  minOrderAmount: number;
  inStock: boolean;
}

export interface OptimizedBasket {
  strategy: 'single-market' | 'multi-market';
  totalCost: number;
  totalSavings: number;
  markets: {
    marketId: string;
    marketName: string;
    items: ProductPrice[];
    subtotal: number;
    deliveryTimeMin: number;
    minOrderAmount: number;
    meetsMinOrder: boolean;
  }[];
  recommendation: string;
}

// Mock veri: Gerçek veri scraper veya API'den gelecek
const MOCK_PRODUCT_PRICES: ProductPrice[] = [
  {
    productId: 'süt-1',
    productName: 'Pınar Tam Yağlı Süt 1L',
    marketId: 'migros-istanbul-1',
    marketName: 'Migros Ataköy',
    price: 24.5,
    unitPrice: '24.50 TL/L',
    deliveryTimeMin: 45,
    minOrderAmount: 100,
    inStock: true,
  },
  {
    productId: 'süt-1',
    productName: 'Pınar Tam Yağlı Süt 1L',
    marketId: 'sok-istanbul-1',
    marketName: 'Şok Bakırköy',
    price: 22.9,
    unitPrice: '22.90 TL/L',
    deliveryTimeMin: 60,
    minOrderAmount: 75,
    inStock: true,
  },
  {
    productId: 'domates-1',
    productName: 'Domates 1kg',
    marketId: 'a101-istanbul-1',
    marketName: 'A101 Yeşilköy',
    price: 18.5,
    unitPrice: '18.50 TL/kg',
    deliveryTimeMin: 50,
    minOrderAmount: 50,
    inStock: true,
  },
  {
    productId: 'domates-1',
    productName: 'Domates 1kg',
    marketId: 'migros-istanbul-1',
    marketName: 'Migros Ataköy',
    price: 21.0,
    unitPrice: '21.00 TL/kg',
    deliveryTimeMin: 45,
    minOrderAmount: 100,
    inStock: true,
  },
];

// Ürün başına en iyi fiyatları getir
function getBestPricesForProducts(productIds: string[]): Record<string, ProductPrice[]> {
  const result: Record<string, ProductPrice[]> = {};

  productIds.forEach(id => {
    const prices = MOCK_PRODUCT_PRICES.filter(p => p.productId === id && p.inStock);
    if (prices.length > 0) {
      result[id] = prices.sort((a, b) => a.price - b.price); // En ucuza göre sırala
    }
  });

  return result;
}

// Tek market stratejisi: Tüm ürünler aynı marketten alınır
function calculateSingleMarketStrategy(
  productIds: string[],
  allPrices: Record<string, ProductPrice[]>
): OptimizedBasket['markets'][0] | null {

  // Tüm olası marketleri topla
  const allMarkets = new Set<string>();
  Object.values(allPrices).forEach(prices => {
    prices.forEach(p => allMarkets.add(p.marketId));
  });

  let bestMarket: OptimizedBasket['markets'][0] | null = null;
  let lowestTotal = Infinity;

  for (const marketId of allMarkets) {
    let subtotal = 0;
    let valid = true;
    const items: ProductPrice[] = [];

    for (const productId of productIds) {
      const prices = allPrices[productId];
      const priceAtMarket = prices.find(p => p.marketId === marketId);

      if (!priceAtMarket) {
        valid = false;
        break;
      }

      subtotal += priceAtMarket.price;
      items.push(priceAtMarket);
    }

    if (valid && subtotal < lowestTotal) {
      lowestTotal = subtotal;
      bestMarket = {
        marketId,
        marketName: items[0].marketName,
        items,
        subtotal,
        deliveryTimeMin: Math.max(...items.map(i => i.deliveryTimeMin)),
        minOrderAmount: items[0].minOrderAmount,
        meetsMinOrder: subtotal >= items[0].minOrderAmount,
      };
    }
  }

  return bestMarket;
}

// Çoklu market stratejisi: Her ürün en ucuz olduğu marketten alınır
function calculateMultiMarketStrategy(
  productIds: string[],
  allPrices: Record<string, ProductPrice[]>
): OptimizedBasket['markets'] {

  const marketGroups: Record<string, {
    marketId: string;
    marketName: string;
    items: ProductPrice[];
    subtotal: number;
    deliveryTimeMin: number;
    minOrderAmount: number;
  }> = {};

  productIds.forEach(productId => {
    const bestPrice = allPrices[productId]?.[0]; // Zaten en ucuza göre sıralı
    if (bestPrice) {
      if (!marketGroups[bestPrice.marketId]) {
        marketGroups[bestPrice.marketId] = {
          marketId: bestPrice.marketId,
          marketName: bestPrice.marketName,
          items: [],
          subtotal: 0,
          deliveryTimeMin: bestPrice.deliveryTimeMin,
          minOrderAmount: bestPrice.minOrderAmount,
        };
      }
      marketGroups[bestPrice.marketId].items.push(bestPrice);
      marketGroups[bestPrice.marketId].subtotal += bestPrice.price;
    }
  });

  return Object.values(marketGroups).map(group => ({
    marketId: group.marketId,
    marketName: group.marketName,
    items: group.items,
    subtotal: group.subtotal,
    deliveryTimeMin: Math.max(...group.items.map(i => i.deliveryTimeMin)),
    minOrderAmount: group.minOrderAmount,
    meetsMinOrder: group.subtotal >= group.minOrderAmount,
  }));
}

// Ana optimizasyon fonksiyonu
export function optimizeBasket(productIds: string[]): OptimizedBasket {
  const allPrices = getBestPricesForProducts(productIds);

  // Gerekli tüm ürünler bulunamazsa
  if (Object.keys(allPrices).length !== productIds.length) {
    throw new Error('Bazı ürünlerin fiyatı bulunamadı.');
  }

  // Stratejileri hesapla
  const singleMarket = calculateSingleMarketStrategy(productIds, allPrices);
  const multiMarket = calculateMultiMarketStrategy(productIds, allPrices);

  const multiTotal = multiMarket.reduce((sum, m) => sum + m.subtotal, 0);
  const singleTotal = singleMarket?.subtotal || Infinity;

  let strategy: 'single-market' | 'multi-market';
  let markets: OptimizedBasket['markets'];
  let totalCost: number;
  let totalSavings: number;

  if (singleMarket && singleTotal <= multiTotal * 1.05) {
    // Tek market, çoklu markete göre %5'ten fazla pahalı değilse tercih et
    strategy = 'single-market';
    markets = [singleMarket];
    totalCost = singleTotal;
    totalSavings = multiTotal - singleTotal;
  } else {
    strategy = 'multi-market';
    markets = multiMarket;
    totalCost = multiTotal;
    totalSavings = singleTotal - multiTotal;
  }

  // Öneri mesajı
  let recommendation = '';
  if (strategy === 'single-market') {
    recommendation = `Tüm ürünler ${markets[0].marketName} marketinden alınabilir. Toplam: ${totalCost.toFixed(2)} TL`;
  } else {
    recommendation = `Ürünler farklı marketlerden alınarak ${Math.abs(totalSavings).toFixed(2)} TL tasarruf edilebilir.`;
  }

  return {
    strategy,
    totalCost,
    totalSavings: Math.abs(totalSavings),
    markets,
    recommendation,
  };
}
