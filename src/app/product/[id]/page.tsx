"use client";

import { useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShoppingCart, TrendingDown, Star, Truck, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import SmartCard from "@/components/ui/SmartCard";
import { CONTENT_STRINGS } from "@/lib/content/strings";
import { MetaGenerator } from "@/lib/seo/meta-generator";
import SEOHead from "@/components/seo/SEOHead";
import { useHaptic } from "@/hooks/useHaptic";
import { withAudioFeedback } from "@/lib/audio-feedback";
import { useKilerContext } from "@/context/KilerContext";
import { getProductImageUrl } from "@/lib/placeholder-images";
import { formatTRY } from "@/lib/utils";
import { MARKETS } from "@/lib/data";

type RouteParams = { id: string };

export default function ProductDetailPage({ params }: { params: RouteParams }) {
  const router = useRouter();
  const { impactMedium, notificationSuccess } = useHaptic();
  const { products, priceMatrix, addToCart } = useKilerContext();

  const product = useMemo(
    () => products.find((p) => String(p.id) === String(params.id)),
    [products, params.id]
  );

  const marketPrices = useMemo(() => {
    if (!product) return [];
    const byMarket = priceMatrix[product.id] || {};

    return Object.entries(byMarket)
      .map(([marketId, data]) => {
        const marketDef = MARKETS.find((m) => m.id === marketId);
        return {
          market: marketDef?.name || marketId,
          price: Number(data.price) || 0,
          unitPrice: product.baseAmount > 0 ? `${formatTRY((Number(data.price) || 0) / product.baseAmount)}/${product.unitType}` : undefined,
          deliveryTime: "30-60 dk",
          rating: 4.3,
          url: data.url || marketDef?.url || "",
        };
      })
      .filter((x) => x.price > 0)
      .sort((a, b) => a.price - b.price);
  }, [priceMatrix, product]);

  const cheapestPrice = marketPrices.length ? marketPrices[0].price : 0;
  const highestPrice = marketPrices.length ? marketPrices[marketPrices.length - 1].price : 0;
  const savings = highestPrice > cheapestPrice ? highestPrice - cheapestPrice : 0;

  const meta = useMemo(() => {
    if (!product) return MetaGenerator.generateHomePage();
    return MetaGenerator.generateProductPage(product.name, cheapestPrice, highestPrice || cheapestPrice);
  }, [product, cheapestPrice, highestPrice]);

  const handleAddToBasket = withAudioFeedback(() => {
    if (!product) return;
    addToCart(product);
    notificationSuccess();
  }, "success");

  const handleBuy = withAudioFeedback(() => {
    impactMedium();
    const bestUrl = marketPrices[0]?.url;
    if (bestUrl) window.open(bestUrl, "_blank", "noopener,noreferrer");
  }, "click");

  if (!product) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground font-bold mb-4">Ürün detayı bulunamadı.</p>
          <Button onClick={() => router.push("/")}>Ana Sayfaya Dön</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEOHead
        meta={meta}
        type="product"
        productData={{
          name: product.name,
          minPrice: cheapestPrice,
          maxPrice: highestPrice || cheapestPrice,
        }}
      />

      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Button
            variant="ghost"
            className="mb-4 -ml-2"
            onClick={() => {
              if (typeof window !== "undefined" && window.history.length > 1) {
                router.back();
                return;
              }
              router.push("/");
            }}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Geri Dön
          </Button>

          <div className="grid gap-6 md:grid-cols-[300px_1fr] mb-6">
            <div className="rounded-2xl border bg-card p-4 flex items-center justify-center">
              <Image
                src={getProductImageUrl(product.image)}
                alt={product.name}
                width={260}
                height={260}
                className="object-contain"
              />
            </div>
            <div>
              <span className="text-sm font-medium text-muted-foreground mb-2 block">{product.category}</span>
              <h1 className="text-3xl md:text-4xl font-black text-foreground mb-3">{product.name}</h1>
              <p className="text-muted-foreground text-lg leading-relaxed">{product.description}</p>
            </div>
          </div>

          {savings > 0 && (
            <div className="inline-flex items-center gap-2 bg-success/10 text-success px-4 py-2 rounded-full mb-6">
              <TrendingDown className="w-5 h-5" />
              <span className="font-black">{CONTENT_STRINGS.productCard.savingsBadge(savings)} tasarruf</span>
            </div>
          )}

          <SmartCard tilt={false} float={false} className="mb-6">
            <div className="p-5">
              <h2 className="font-black text-lg mb-4 text-foreground">Market Fiyatları</h2>

              <div className="space-y-3">
                {marketPrices.length === 0 ? (
                  <div className="p-4 rounded-xl bg-muted/40 text-sm text-muted-foreground">
                    Bu ürün için henüz market fiyatı bulunamadı.
                  </div>
                ) : (
                  marketPrices.map((price, index) => (
                    <div
                      key={`${price.market}-${index}`}
                      className={`flex justify-between items-center p-4 rounded-xl transition-all ${
                        index === 0 ? "bg-success/10 border-2 border-success/30" : "bg-surface-1 hover:bg-surface-2"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center font-black ${
                            index === 0 ? "bg-success text-white" : "bg-primary/10 text-primary"
                          }`}
                        >
                          {price.market[0]}
                        </div>
                        <div>
                          <div className="font-black text-foreground">{price.market}</div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Truck className="w-3 h-3" />
                              {price.deliveryTime}
                            </span>
                            <span className="flex items-center gap-1">
                              <Star className="w-3 h-3 fill-warning text-warning" />
                              {price.rating}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-black text-xl ${index === 0 ? "text-success" : "text-foreground"}`}>
                          {CONTENT_STRINGS.productCard.bestPrice(price.price)}
                        </div>
                        {price.unitPrice && <div className="text-xs text-muted-foreground">{price.unitPrice}</div>}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <Button
                  onClick={handleAddToBasket}
                  className="flex-1 rounded-xl font-black bg-primary hover:bg-primary/90"
                  disabled={!marketPrices.length}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  {CONTENT_STRINGS.basket.addToCart}
                </Button>
                <Button
                  onClick={handleBuy}
                  className="flex-1 rounded-xl font-black bg-gradient-to-r from-accent to-accent/80"
                  disabled={!marketPrices.length}
                >
                  {CONTENT_STRINGS.productCard.buyBest}
                </Button>
              </div>
            </div>
          </SmartCard>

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

