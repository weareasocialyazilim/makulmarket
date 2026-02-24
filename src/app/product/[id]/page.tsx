// src/app/product/[id]/page.tsx
"use client";

import { useEffect, useState } from 'react';
import { ArrowLeft, ShoppingCart, TrendingDown, Star, Truck, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SmartCard from '@/components/ui/SmartCard';
import { CONTENT_STRINGS } from '@/lib/content/strings';
import { MetaGenerator } from '@/lib/seo/meta-generator';
import SEOHead from '@/components/seo/SEOHead';
import { useHaptic } from '@/hooks/useHaptic';
import { withAudioFeedback } from '@/lib/audio-feedback';
import { useRouter } from 'next/navigation';

interface PriceInfo {
  market: string;
  price: number;
  unitPrice?: string;
  deliveryTime: string;
  rating?: number;
}

interface ProductDetail {
  id: string;
  name: string;
  description: string;
  image?: string;
  prices: PriceInfo[];
  savings: number;
  category?: string;
}

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [meta, setMeta] = useState(MetaGenerator.generateHomePage());
  const { impactMedium, notificationSuccess } = useHaptic();
  const router = useRouter();

  useEffect(() => {
    // Mock product data - Gerçek veri API'den gelecek
    const mockProduct: ProductDetail = {
      id: params.id,
      name: "Pınar Tam Yağlı Süt 1L",
      description: "Her gün taze, her damlası lezzet. Pınar Tam Yağlı Süt, günlük beslenmenizin vazgeçilmezi. Yüksek kaliteli süt proteinleri ile enerjinizi destekler.",
      image: "/products/sut.jpg",
      category: "Süt ve Süt Ürünleri",
      savings: 12,
      prices: [
        { market: "Migros", price: 24.50, unitPrice: "24.50 TL/L", deliveryTime: "45 dk", rating: 4.5 },
        { market: "Şok", price: 22.90, unitPrice: "22.90 TL/L", deliveryTime: "60 dk", rating: 4.2 },
        { market: "A101", price: 23.80, unitPrice: "23.80 TL/L", deliveryTime: "50 dk", rating: 4.3 },
        { market: "Carrefour", price: 25.90, unitPrice: "25.90 TL/L", deliveryTime: "30 dk", rating: 4.7 }
      ]
    };

    setProduct(mockProduct);

    // SEO meta oluştur
    const minPrice = Math.min(...mockProduct.prices.map(p => p.price));
    const maxPrice = Math.max(...mockProduct.prices.map(p => p.price));
    const productMeta = MetaGenerator.generateProductPage(mockProduct.name, minPrice, maxPrice);
    setMeta(productMeta);
  }, [params.id]);

  const handleAddToBasket = withAudioFeedback(() => {
    notificationSuccess();
    console.log('Sepete eklendi');
  }, 'success');

  const handleBuy = withAudioFeedback(() => {
    impactMedium();
    console.log('Satın al');
  }, 'click');

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Yükleniyor...</div>
      </div>
    );
  }

  const cheapestPrice = Math.min(...product.prices.map(p => p.price));
  const cheapestMarket = product.prices.find(p => p.price === cheapestPrice);

  return (
    <>
      <SEOHead
        meta={meta}
        type="product"
        productData={{
          name: product.name,
          minPrice: cheapestPrice,
          maxPrice: Math.max(...product.prices.map(p => p.price))
        }}
      />

      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {/* Geri Butonu */}
          <Button
            variant="ghost"
            className="mb-4 -ml-2"
            onClick={() => {
              if (typeof window !== 'undefined' && window.history.length > 1) {
                router.back();
                return;
              }
              router.push('/');
            }}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Geri Dön
          </Button>

          {/* Ürün Başlığı */}
          <div className="mb-6">
            {product.category && (
              <span className="text-sm font-medium text-muted-foreground mb-2 block">
                {product.category}
              </span>
            )}
            <h1 className="text-3xl md:text-4xl font-black text-foreground mb-3">
              {product.name}
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Tasarruf Badge */}
          {product.savings > 0 && (
            <div className="inline-flex items-center gap-2 bg-success/10 text-success px-4 py-2 rounded-full mb-6">
              <TrendingDown className="w-5 h-5" />
              <span className="font-black">
                {CONTENT_STRINGS.productCard.savingsBadge(product.savings)} tasarruf
              </span>
            </div>
          )}

          {/* Fiyat Karşılaştırması */}
          <SmartCard tilt={false} float={false} className="mb-6">
            <div className="p-5">
              <h2 className="font-black text-lg mb-4 text-foreground">
                Market Fiyatları
              </h2>

              <div className="space-y-3">
                {product.prices
                  .sort((a, b) => a.price - b.price)
                  .map((price, index) => (
                    <div
                      key={price.market}
                      className={`flex justify-between items-center p-4 rounded-xl transition-all ${
                        index === 0
                          ? 'bg-success/10 border-2 border-success/30'
                          : 'bg-surface-1 hover:bg-surface-2'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black ${
                          index === 0 ? 'bg-success text-white' : 'bg-primary/10 text-primary'
                        }`}>
                          {price.market[0]}
                        </div>
                        <div>
                          <div className="font-black text-foreground">{price.market}</div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Truck className="w-3 h-3" />
                              {price.deliveryTime}
                            </span>
                            {price.rating && (
                              <span className="flex items-center gap-1">
                                <Star className="w-3 h-3 fill-warning text-warning" />
                                {price.rating}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-black text-xl ${
                          index === 0 ? 'text-success' : 'text-foreground'
                        }`}>
                          {CONTENT_STRINGS.productCard.bestPrice(price.price)}
                        </div>
                        {price.unitPrice && (
                          <div className="text-xs text-muted-foreground">
                            {price.unitPrice}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-6">
                <Button
                  onClick={handleAddToBasket}
                  className="flex-1 rounded-xl font-black bg-primary hover:bg-primary/90"
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  {CONTENT_STRINGS.basket.addToCart}
                </Button>
                <Button
                  onClick={handleBuy}
                  className="flex-1 rounded-xl font-black bg-gradient-to-r from-accent to-accent/80"
                >
                  {CONTENT_STRINGS.productCard.buyBest}
                </Button>
              </div>
            </div>
          </SmartCard>

          {/* Güvenceler */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-1">
              <Shield className="w-5 h-5 text-success" />
              <span className="text-sm font-medium">Güvenli Ödeme</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-1">
              <Truck className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">Hızlı Teslimat</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
