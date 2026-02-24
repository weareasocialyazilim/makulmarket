import { NextRequest, NextResponse } from 'next/server';

// Mock gerçek zamanlı fiyat verisi
const LIVE_PRICES = new Map<string, number>([
  ['sut-sutas-1l', 29.90],
  ['yumurta-mutlu-15', 64.90],
  ['peynir-ezine-600g', 185.00],
  ['cikolata-karam-50g', 12.50]
]);

// Fiyat değişim geçmişi
const PRICE_HISTORY: Record<string, Array<{timestamp: number, price: number}>> = {
  'sut-sutas-1l': [
    { timestamp: Date.now() - 3600000, price: 32.50 },
    { timestamp: Date.now() - 1800000, price: 31.20 },
    { timestamp: Date.now(), price: 29.90 }
  ]
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');

  if (productId) {
    // Tek ürün fiyatı
    const currentPrice = LIVE_PRICES.get(productId);
    const history = PRICE_HISTORY[productId] || [];

    return NextResponse.json({
      productId,
      currentPrice,
      history,
      lastUpdated: Date.now()
    });
  }

  // Tüm ürünlerin fiyatları
  const allPrices = Array.from(LIVE_PRICES.entries()).map(([id, price]) => ({
    productId: id,
    currentPrice: price,
    change: calculatePriceChange(id)
  }));

  return NextResponse.json({ prices: allPrices, lastUpdated: Date.now() });
}

function calculatePriceChange(productId: string): { amount: number; percentage: number; trend: 'up' | 'down' | 'stable' } {
  const history = PRICE_HISTORY[productId];
  if (!history || history.length < 2) {
    return { amount: 0, percentage: 0, trend: 'stable' };
  }

  const latest = history[history.length - 1].price;
  const previous = history[history.length - 2].price;
  const amount = latest - previous;
  const percentage = ((amount / previous) * 100);

  let trend: 'up' | 'down' | 'stable' = 'stable';
  if (Math.abs(percentage) > 0.5) {
    trend = amount > 0 ? 'up' : 'down';
  }

  return { amount, percentage: Math.abs(percentage), trend };
}
