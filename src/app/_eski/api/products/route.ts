// src/app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server';

// Mock veri - Gerçek veri Supabase'den gelecek
const MOCK_PRODUCTS = [
  {
    id: 'sut-sutas-1l',
    name: 'Sütaş Tam Yağlı Süt 1L',
    category: 'sut',
    prices: [
      { market: 'Migros', price: 32.50, inStock: true },
      { market: 'Şok', price: 29.90, inStock: true },
      { market: 'A101', price: 31.20, inStock: true },
      { market: 'Carrefour', price: 33.80, inStock: true }
    ],
    image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&q=80'
  },
  {
    id: 'yumurta-mutlu-15',
    name: 'Mutlu Gezen Tavuk Yumurtası 15\'li',
    category: 'yumurta',
    prices: [
      { market: 'Migros', price: 68.50, inStock: true },
      { market: 'Şok', price: 64.90, inStock: true },
      { market: 'A101', price: 66.30, inStock: true },
      { market: 'Carrefour', price: 69.20, inStock: true }
    ],
    image: 'https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=200&q=80'
  },
  {
    id: 'peynir-ezine-600g',
    name: 'Tahsildaroğlu Ezine Peyniri 600g',
    category: 'peynir',
    prices: [
      { market: 'Migros', price: 192.50, inStock: true },
      { market: 'Şok', price: 188.90, inStock: true },
      { market: 'A101', price: 195.30, inStock: false },
      { market: 'Carrefour', price: 185.00, inStock: true }
    ],
    image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=200&q=80'
  },
  {
    id: 'cikolata-karam-50g',
    name: 'Eti Karam Gurme Çikolata 50g',
    category: 'atistirmalik',
    prices: [
      { market: 'Migros', price: 13.50, inStock: true },
      { market: 'Şok', price: 12.50, inStock: true },
      { market: 'A101', price: 12.80, inStock: true },
      { market: 'Carrefour', price: 14.20, inStock: true }
    ],
    image: 'https://images.unsplash.com/photo-1548813351-871ce2868202?w=200&q=80'
  },
  {
    id: 'ekmek-lavas-500g',
    name: 'Lavas Ekmek 500g',
    category: 'ekmek',
    prices: [
      { market: 'Migros', price: 15.50, inStock: true },
      { market: 'Şok', price: 12.90, inStock: true },
      { market: 'A101', price: 13.50, inStock: true },
      { market: 'Carrefour', price: 14.80, inStock: true }
    ],
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&q=80'
  },
  {
    id: 'domates-1kg',
    name: 'Domates 1kg',
    category: 'sebze',
    prices: [
      { market: 'Migros', price: 24.90, inStock: true },
      { market: 'Şok', price: 19.90, inStock: true },
      { market: 'A101', price: 22.50, inStock: true },
      { market: 'Carrefour', price: 26.80, inStock: true }
    ],
    image: 'https://images.unsplash.com/photo-1546470427-e26264be0b11?w=200&q=80'
  }
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.toLowerCase() || '';
  const category = searchParams.get('category') || '';

  let filteredProducts = MOCK_PRODUCTS;

  // Arama filtresi
  if (query) {
    filteredProducts = filteredProducts.filter(product =>
      product.name.toLowerCase().includes(query)
    );
  }

  // Kategori filtresi
  if (category && category !== 'all') {
    filteredProducts = filteredProducts.filter(product =>
      product.category === category
    );
  }

  // Her ürüne en iyi fiyatı ekle
  const productsWithBestPrice = filteredProducts.map(product => {
    const availablePrices = product.prices.filter(p => p.inStock);

    // Stokta ürün yoksa varsayılan değerler kullan
    if (availablePrices.length === 0) {
      return {
        ...product,
        bestPrice: null,
        bestMarket: 'Stokta yok',
        lowestPrice: null,
        highestPrice: null,
        savings: 0
      };
    }

    const bestPrice = availablePrices.reduce((best, current) =>
      current.price < best.price ? current : best
    );
    const lowestPrice = Math.min(...availablePrices.map(p => p.price));
    const highestPrice = Math.max(...availablePrices.map(p => p.price));

    return {
      ...product,
      bestPrice: bestPrice.price,
      bestMarket: bestPrice.market,
      lowestPrice,
      highestPrice,
      savings: highestPrice - lowestPrice
    };
  });

  return NextResponse.json({
    products: productsWithBestPrice,
    count: productsWithBestPrice.length,
    filters: {
      query,
      category
    }
  });
}

// Ürün güncelleme (scraper için)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Burada Supabase'e kaydetme işlemi yapılacak
    // Şimdilik sadece başarı yanıtı dönelim

    return NextResponse.json({
      success: true,
      message: 'Ürünler güncellendi',
      received: body.products?.length || 0
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Güncelleme başarısız' },
      { status: 500 }
    );
  }
}
