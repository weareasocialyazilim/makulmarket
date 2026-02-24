"use client";

import { useState, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShoppingCart, TrendingDown, Scale, Search, Info, Clock3 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useKilerContext } from '@/context/KilerContext';
import type { Product as ProductType, MarketCategory } from '@/lib/types';
import { getProductImageUrl } from '@/lib/placeholder-images';
import { formatTRY } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface MarketViewProps {
  products: ProductType[];
  categories: MarketCategory[];
  searchQuery: string;
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export default function MarketView({
  products,
  categories,
  activeCategory,
  onCategoryChange,
}: MarketViewProps) {
  const { getMinPriceData, lastSyncTime, cart, addToCart, flashingProducts } = useKilerContext();
  const [imgError, setImgError] = useState<Record<string, boolean>>({});

  const lastSyncLabel = useMemo(() => {
    if (!lastSyncTime) return null;
    const date = new Date(lastSyncTime);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }, [lastSyncTime]);

  // Basit filtreleme - sadece category'ye göre
  const filteredProducts = products.filter(p =>
    activeCategory === 'all' || p.category === activeCategory
  );

  const handleAddToCart = (e: React.MouseEvent, product: ProductType) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Kategori Filtreleri - Yatay kaydırılabilir */}
      <div className="flex overflow-x-auto no-scrollbar pb-4 gap-2">
        <Button
          variant={activeCategory === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onCategoryChange('all')}
          className="rounded-full text-xs font-black"
        >
          Tümü
        </Button>
        {categories.slice(0, 5).map((cat) => (
          <Button
            key={cat.id}
            variant={activeCategory === cat.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => onCategoryChange(cat.id)}
            className="rounded-full text-xs font-black whitespace-nowrap"
          >
            <span className="mr-1">{cat.icon}</span>
            {cat.name}
          </Button>
        ))}
      </div>

      {/* Fiyat Bilgilendirme */}
      <div className="mb-5 rounded-xl border border-border/70 bg-muted/40 px-4 py-3 flex items-center gap-2.5">
        <Info className="w-4.5 h-4.5 text-foreground/70 flex-shrink-0" />
        <p className="text-[13px] font-semibold text-foreground/80 leading-snug">
          Fiyatlar marketlerde anlık değişebilir. Nihai fiyat satın alma sırasında market sitesinde kesinleşir.
        </p>
        {lastSyncLabel && (
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-card border px-2.5 py-1 text-[11px] font-black text-primary whitespace-nowrap">
            <Clock3 className="w-3.5 h-3.5" />
            {lastSyncLabel}
          </span>
        )}
      </div>

      {/* Ürünler */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-3xl border">
          <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground font-bold">Ürün bulunamadı.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => {
            const { price: minPrice, oldPrice, market: bestMarket } = getMinPriceData(product.id);
            const savings = oldPrice > minPrice ? ((oldPrice - minPrice) / oldPrice) * 100 : 0;
            const unitPrice = minPrice > 0 && product.baseAmount > 0 ? minPrice / product.baseAmount : 0;
            const isFlashing = flashingProducts.includes(product.id);
            const cartItem = cart.find(c => c.product.id === product.id);
            const imgSrc = imgError[product.id]
              ? getProductImageUrl('p1')
              : getProductImageUrl(product.image);

            return (
              <Link key={product.id} href={`/product/${product.id}`} className="block">
                <Card className={cn(
                  "mm-card overflow-hidden rounded-3xl border-border/50 hover:border-primary/50",
                  isFlashing && 'border-primary/60 shadow-xl shadow-primary/15'
                )}>
                  <CardContent className="p-0">
                    {/* Ürün Görseli */}
                    <div className="relative h-40 w-full bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center">
                      <Image
                        src={imgSrc}
                        alt={product.name}
                        fill
                        className="object-contain p-2"
                        onError={() => setImgError(prev => ({ ...prev, [product.id]: true }))}
                      />

                      {/* Tasarruf Etiketi */}
                      {savings > 0 && (
                        <Badge className="absolute top-2 right-2 mm-badge bg-green-100 text-green-800">
                          <TrendingDown className="w-3 h-3" />
                          %{Math.round(savings)}
                        </Badge>
                      )}

                      {/* Sepet Durumu */}
                      {cartItem && (
                        <div className="absolute bottom-2 right-2 bg-primary text-primary-foreground px-2 py-1 rounded-full text-xs font-black">
                          {cartItem.quantity} adet
                        </div>
                      )}
                    </div>

                    {/* Ürün Bilgisi */}
                    <div className="p-3">
                      <h3 className="font-black text-sm leading-tight line-clamp-2 mb-1">
                        {product.name}
                      </h3>

                      <div className="flex items-baseline gap-1 mb-2">
                        <span className="text-lg font-black text-foreground">
                          {formatTRY(minPrice)}
                        </span>
                        {unitPrice > 0 && (
                          <span className="text-xs text-muted-foreground flex items-center">
                            <Scale className="w-3 h-3 mr-0.5" />
                            {formatTRY(unitPrice)}/{product.unitType}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="text-[10px] font-black px-2 py-1">
                          {bestMarket || 'En Uygun'}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => handleAddToCart(e, product)}
                        >
                          <ShoppingCart className="w-4 h-4 text-primary" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
