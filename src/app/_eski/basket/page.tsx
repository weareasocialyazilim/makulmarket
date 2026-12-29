// src/app/basket/page.tsx

"use client";

import { useEffect, useState } from 'react';
import { ShoppingCart, MapPin, TrendingDown, ChevronRight, Share2, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { optimizeBasket, OptimizedBasket } from '@/lib/optimizer';
import { BasketHandler } from '@/lib/basket-handler';

export default function BasketPage() {
  const [optimized, setOptimized] = useState<OptimizedBasket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const calculate = async () => {
      try {
        // Gerçek sepet items'larını al
        const basketItems = BasketHandler.getItems();

        if (basketItems.length === 0) {
          // Mock data for demo
          const result = optimizeBasket(['süt-1', 'domates-1']);
          setOptimized(result);
        } else {
          const result = optimizeBasket(basketItems);
          setOptimized(result);
        }
      } catch (error) {
        console.error('Optimizasyon hatası:', error);
      } finally {
        setIsLoading(false);
      }
    };
    calculate();
  }, []);

  // Deep link ile market yönlendirmesi
  const handleMarketRedirect = (marketId: string, items: { productId: string }[]) => {
    const itemIds = items.map(item => item.productId);
    const queryString = itemIds.join(',');

    const marketLinks: Record<string, string> = {
      'migros-istanbul-1': `https://www.migros.com.tr/arama?q=${encodeURIComponent(queryString)}`,
      'sok-istanbul-1': `https://www.sokmarket.com.tr/arama?q=${encodeURIComponent(queryString)}`,
      'a101-istanbul-1': `https://www.a101.com.tr/arama?q=${encodeURIComponent(queryString)}`,
      'carrefour-istanbul-1': `https://www.carrefoursa.com/arama?q=${encodeURIComponent(queryString)}`,
    };

    const url = marketLinks[marketId] || 'https://www.makulmarket.com';

    // Tarayıcı eklentisine de gönder
    BasketHandler.sendToExtension(itemIds);

    // Yeni sekmede aç
    window.open(url, '_blank');
  };

  // Sepeti paylaş (WhatsApp vs)
  const shareBasket = async () => {
    if (!optimized) return;

    const itemNames = optimized.markets.flatMap(m => m.items.map(i => i.productName)).join(', ');
    const shareText = `🛒 Makul Market Sepetim\n\n${itemNames}\n\nToplam: ${optimized.totalCost.toFixed(2)} TL\nTasarruf: ${optimized.totalSavings.toFixed(2)} TL\n\n`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Makul Market Sepetim',
          text: shareText,
          url: window.location.href,
        });
      } catch (e) {
        // Kullanıcı iptal ettiyse veya hata olduysa
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  // Linki kopyala
  const copyToClipboard = () => {
    const shareUrl = `${window.location.origin}/basket?items=${optimized?.markets.flatMap(m => m.items.map(i => i.productId)).join(',')}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="w-12 h-12 mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Sepet analiz ediliyor...</p>
        </div>
      </div>
    );
  }

  if (!optimized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground mb-4">Sepetinizde ürün bulunamadı.</p>
          <Button asChild>
            <a href="/">Alışverişe Başla</a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="border-b border-border py-6 px-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-foreground flex items-center gap-2">
              <ShoppingCart className="w-6 h-6" />
              Akıllı Sepet
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {optimized.recommendation}
            </p>
          </div>

          {/* Paylaş Butonu */}
          <Button variant="outline" size="sm" onClick={shareBasket}>
            {copiedLink ? <Check className="w-4 h-4 mr-1" /> : <Share2 className="w-4 h-4 mr-1" />}
            {copiedLink ? 'Kopyalandı!' : 'Paylaş'}
          </Button>
        </div>
      </div>

      {/* Tasarruf Özeti */}
      {optimized.totalSavings > 0 && (
        <div className="px-6 py-4">
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
            <TrendingDown className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <span className="font-black text-green-800">
              {optimized.totalSavings.toFixed(2)} TL tasarruf!
            </span>
          </div>
        </div>
      )}

      {/* Market Grupları */}
      <div className="px-6 space-y-6 mt-6">
        {optimized.markets.map((market) => (
          <Card key={market.marketId} className="overflow-hidden rounded-3xl border-border/50">
            <CardContent className="p-0">
              <div className="p-4 border-b border-border/50 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  <h3 className="font-black text-foreground">{market.marketName}</h3>
                </div>
                {!market.meetsMinOrder && (
                  <Badge variant="destructive" className="text-[10px] font-black">
                    Min. sipariş: {market.minOrderAmount} TL
                  </Badge>
                )}
              </div>

              <div className="p-4 space-y-3">
                {market.items.map((item) => (
                  <div key={item.productId} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{item.productName}</span>
                    <span className="font-black">{item.price.toFixed(2)} TL</span>
                  </div>
                ))}

                <div className="pt-3 border-t border-border/50 flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Ara toplam</span>
                  <span className="font-black text-lg">{market.subtotal.toFixed(2)} TL</span>
                </div>

                <Button
                  className="w-full mt-3 font-black"
                  onClick={() => handleMarketRedirect(market.marketId, market.items)}
                >
                  {market.items.length === 1 ? 'Ürünü Al' : 'Sepeti Al'}
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Toplam */}
      <div className="px-6 mt-6">
        <div className="bg-card border rounded-2xl p-4 flex justify-between items-center">
          <span className="font-black text-lg">Toplam</span>
          <span className="font-black text-2xl text-primary">{optimized.totalCost.toFixed(2)} TL</span>
        </div>
      </div>

      {/* Alt Bilgi */}
      <div className="px-6 mt-8 text-center text-xs text-muted-foreground">
        <p>Market sitelerinde fiyatlar değişebilir. Son kontrol tarihi: Bugün</p>
      </div>
    </div>
  );
}
