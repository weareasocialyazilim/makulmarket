"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Minus, Heart, Package, Percent, Scale, TrendingDown } from "lucide-react";
import { useKilerContext } from "@/context/KilerContext";
import { getImageUrl, getProductImageUrl } from '@/lib/placeholder-images';
import type { Product } from "@/lib/types";
import { cn, formatTRY } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function ProductCard({ product }: { product: Product }) {
  const { cart, addToCart, updateCartQuantity, toggleFavorite, favorites, pantry, flashingProducts, setSelectedProduct, getMinPriceData } = useKilerContext();
  const [imgSrc, setImgSrc] = useState(getProductImageUrl(product.image));

  const { price: minPrice, oldPrice } = getMinPriceData(product.id);
  const cartItem = cart.find(c => c.product.id === product.id);
  const unitPrice = minPrice > 0 ? minPrice / product.baseAmount : 0;
  const savings = oldPrice > minPrice ? oldPrice - minPrice : 0;
  const discountPercent = oldPrice > 0 && oldPrice > minPrice ? Math.round(((oldPrice - minPrice) / oldPrice) * 100) : 0;
  const isFlashing = flashingProducts.includes(product.id);
  const isFav = favorites.includes(product.id);
  const isInPantry = pantry[product.id] !== undefined;

  return (
    <div
      onClick={() => setSelectedProduct(product)}
      className={cn(
        "relative flex flex-col bg-white/85 backdrop-blur-md rounded-3xl border cursor-pointer select-none",
        isFlashing ? 'border-primary/60 shadow-xl shadow-primary/15 scale-[1.02]' : 'border-primary/15 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/35',
        "transition-all duration-500 group p-2.5 pb-3"
      )}
    >
      <div className="relative mb-3 bg-gradient-to-b from-[#f7f6f2] to-white rounded-2xl p-3 aspect-square flex items-center justify-center border border-primary/10">
        <div className="absolute top-2 left-2 flex flex-col gap-1.5 z-10">
          {discountPercent > 0 && (
            <div className="flex items-center gap-0.5 text-[10px] font-black bg-destructive text-destructive-foreground px-1.5 py-1 rounded-md shadow-md shadow-destructive/20">
              <Percent className="w-3 h-3" /> %{discountPercent}
            </div>
          )}
          {product.tag && (
            <div className={cn("flex items-center gap-1 text-[9px] font-black uppercase px-1.5 py-1 rounded-md border shadow-sm", product.tagColor)}>
              {product.tag}
            </div>
          )}
        </div>
        
        <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={(e) => { e.stopPropagation(); toggleFavorite(product.id); }}
              className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full shadow-sm border border-primary/15 hover:bg-white active:scale-90"
            >
            <Heart className={cn("w-4 h-4 transition-colors", isFav ? 'text-destructive fill-destructive' : 'text-slate-300')} />
          </Button>
          {isInPantry && (
             <div className="p-1.5 bg-emerald-100/90 backdrop-blur-sm rounded-full shadow-sm" title="Erzak Dolabında">
               <Package className="w-4 h-4 text-emerald-600" />
             </div>
          )}
        </div>

        <Image
          src={imgSrc}
          alt={product.name}
          width={120}
          height={120}
          className="object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500"
          onError={() => setImgSrc(getImageUrl('p1'))}
        />
        
        <div className="absolute -bottom-4 right-2 z-20">
          {cartItem ? (
            <div className="flex items-center bg-primary rounded-xl shadow-lg shadow-primary/30 text-primary-foreground p-0.5 transform transition-transform select-none animate-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
              <Button size="icon" variant="ghost" onClick={() => updateCartQuantity(product.id, -1)} className="w-8 h-8 rounded-lg text-primary-foreground hover:bg-primary/80 active:scale-90"><Minus className="w-4 h-4" /></Button>
              <span className="text-xs font-black w-6 text-center">{cartItem.quantity}</span>
              <Button size="icon" variant="ghost" onClick={() => updateCartQuantity(product.id, 1)} className="w-8 h-8 rounded-lg text-primary-foreground hover:bg-primary/80 active:scale-90"><Plus className="w-4 h-4" /></Button>
            </div>
          ) : (
            <Button
              size="icon"
              onClick={(e) => { e.stopPropagation(); addToCart(product); }}
              className="bg-white text-primary shadow-lg shadow-primary/10 rounded-xl w-12 h-12 hover:bg-primary/10 active:scale-90 transition-all border border-primary/20"
            >
              <Plus className="w-5 h-5 stroke-[3]" />
            </Button>
          )}
        </div>
      </div>

      <div className="px-1.5 flex-1 flex flex-col mt-2">
        <div className="mb-1.5">
          <div className="flex items-center gap-2">
            <span className="font-black text-lg tracking-tight transition-colors duration-500 text-primary">{formatTRY(minPrice)}</span>
            {oldPrice > 0 && <span className="text-xs font-semibold text-muted-foreground line-through">{formatTRY(oldPrice)}</span>}
          </div>
          {savings > 0 && (
            <div className="mt-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-1.5 py-0.5 inline-flex items-center gap-1">
              <TrendingDown className="w-3 h-3" />
              Avantaj: {formatTRY(savings)}
            </div>
          )}
        </div>
        <div className="text-xs font-bold text-foreground leading-tight line-clamp-2 mb-2 group-hover:text-primary transition-colors">{product.name}</div>
        
        <div className="mt-auto flex items-center justify-between border-t pt-2">
          <span className="text-[10px] font-black text-secondary-foreground bg-secondary px-1.5 py-0.5 rounded-md">{product.volume}</span>
          {minPrice > 0 && (
            <span className="text-[9px] font-bold text-muted-foreground flex items-center gap-0.5">
              <Scale className="w-3 h-3" /> {formatTRY(unitPrice)}/{product.unitType}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
