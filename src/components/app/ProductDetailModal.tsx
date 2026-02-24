"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X, Heart, Plus, Activity, Beef, Wheat, PlusCircle, CheckCircle2, Repeat } from "lucide-react";
import { useKilerContext } from "@/context/KilerContext";
import { getImageUrl, getProductImageUrl } from '@/lib/placeholder-images';
import { cn, formatTRY } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { NutritionBar } from "@/components/app/NutritionBar";
import { useRouter } from "next/navigation";

export default function ProductDetailModal() {
  const { selectedProduct, setSelectedProduct, addToCart, toggleFavorite, favorites, pantry, togglePantry, hasPlatformAccess, getMinPriceData, findAlternatives } = useKilerContext();
  const router = useRouter();
  const [mainImageSrc, setMainImageSrc] = useState('');

  useEffect(() => {
    if (!selectedProduct) return;
    setMainImageSrc(getProductImageUrl(selectedProduct.image));
  }, [selectedProduct]);

  if (!selectedProduct) return null;

  const { price } = getMinPriceData(selectedProduct.id);
  const isFav = favorites.includes(selectedProduct.id);
  const inPantry = pantry[selectedProduct.id] !== undefined;

  const handleTogglePantry = () => {
    if (!hasPlatformAccess) {
      setSelectedProduct(null);
      router.push('/profil');
      return;
    }
    togglePantry(selectedProduct.id);
  }

  return (
    <Dialog open={!!selectedProduct} onOpenChange={(isOpen) => !isOpen && setSelectedProduct(null)}>
      <DialogContent hideClose className="max-w-md p-0 gap-0 rounded-t-[32px] sm:rounded-[32px] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex-1 overflow-y-auto max-h-[85dvh]">
          <div className="relative h-64 sm:h-80 w-full bg-gray-50 flex items-center justify-center p-6 flex-shrink-0">
            <Image
              src={mainImageSrc || getProductImageUrl(selectedProduct.image)}
              alt={selectedProduct.name}
              width={200}
              height={200}
              className="object-contain mix-blend-multiply drop-shadow-xl"
              onError={() => setMainImageSrc(getImageUrl('p1'))}
            />
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 bg-white/80 backdrop-blur-md rounded-full hover:bg-white shadow-sm z-10 active:scale-90"
            >
              <X className="w-5 h-5" />
            </Button>
            {selectedProduct.tag && (
              <div className={cn("absolute top-4 left-4 text-[10px] font-black uppercase px-2.5 py-1.5 rounded-lg border shadow-sm", selectedProduct.tagColor)}>
                {selectedProduct.tag}
              </div>
            )}
          </div>

          <div className="p-6">
            <DialogHeader className="mb-4">
              <div className="flex justify-between items-start">
                <div>
                  <DialogTitle className="text-2xl font-black text-foreground leading-tight text-left mb-1">{selectedProduct.name}</DialogTitle>
                  <DialogDescription className="text-xs font-bold text-muted-foreground uppercase tracking-widest text-left">{selectedProduct.category}</DialogDescription>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => toggleFavorite(selectedProduct.id)}
                  className="w-12 h-12 bg-secondary rounded-full hover:bg-destructive/10 flex-shrink-0"
                >
                  <Heart className={cn("w-6 h-6 transition-colors", isFav ? 'text-destructive fill-destructive' : 'text-slate-300')} />
                </Button>
              </div>
            </DialogHeader>

            <p className="text-sm font-medium text-secondary-foreground leading-relaxed mb-6">{selectedProduct.description || 'Bu ürün için henüz detaylı bir açıklama girilmemiştir.'}</p>

            <Button
              onClick={handleTogglePantry}
              variant={inPantry ? 'outline' : 'default'}
              className={cn(
                'w-full py-3 mb-6 h-auto rounded-xl font-bold text-sm border-2 transition-all active:scale-95 select-none',
                inPantry ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-secondary border-border text-secondary-foreground hover:border-primary'
              )}
            >
              {inPantry ? <CheckCircle2 className="w-5 h-5 mr-2" /> : <PlusCircle className="w-5 h-5 mr-2" />}
              {inPantry ? 'Erzak Dolabında' : 'Erzak Dolabına Ekle (Evde Var)'}
            </Button>

            {selectedProduct.nutrition && (
              <div className="mb-6">
                <h4 className="text-xs font-black text-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5"><Activity className="w-4 h-4 text-destructive" /> Besin Değerleri <span className="text-muted-foreground normal-case tracking-normal">(1 Paket İçin)</span></h4>
                <div className="space-y-3">
                  <NutritionBar label="Protein" value={selectedProduct.nutrition.protein} unit="g" icon={Beef} color="bg-blue-500" max={50} />
                  <NutritionBar label="Karbonhidrat" value={selectedProduct.nutrition.carbs} unit="g" icon={Wheat} color="bg-amber-500" max={250} />
                </div>
              </div>
            )}

            {findAlternatives(selectedProduct).length > 0 && (
              <div className="mb-6">
                <h4 className="text-xs font-black text-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Repeat className="w-3.5 h-3.5 text-primary" /> Muadil / Benzer Ürünler
                </h4>
                <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2 select-none">
                  {findAlternatives(selectedProduct).map(simProd => {
                    const { price: simPrice } = getMinPriceData(simProd.id);
                    return (
                      <AlternativeProductCard
                        key={simProd.id}
                        product={simProd}
                        price={simPrice}
                        onSelect={() => setSelectedProduct(simProd)}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="p-5 bg-card border-t pb-safe flex-shrink-0 z-10 flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">En Uygun Fiyat</p>
            <p className="text-3xl font-black text-primary leading-none">{formatTRY(price)}</p>
          </div>
          <Button onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }} className="h-14 px-8 text-base font-black rounded-2xl shadow-xl shadow-primary/30 flex-1">
            <Plus className="w-5 h-5 mr-2" /> Sepete Ekle
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AlternativeProductCard({
  product,
  price,
  onSelect,
}: {
  product: Product;
  price: number;
  onSelect: () => void;
}) {
  const [imgSrc, setImgSrc] = useState(getProductImageUrl(product.image));

  useEffect(() => {
    setImgSrc(getProductImageUrl(product.image));
  }, [product.image]);

  return (
    <div onClick={onSelect} className="w-28 flex-shrink-0 cursor-pointer group active:scale-95 transition-transform">
      <div className="bg-secondary rounded-xl p-2 mb-2 border group-hover:border-primary/20 transition-colors relative">
        <Image
          src={imgSrc}
          alt={product.name}
          width={80}
          height={80}
          className="w-full aspect-square object-contain mix-blend-multiply"
          onError={() => setImgSrc(getImageUrl('p1'))}
        />
        <div className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-sm">
          {formatTRY(price)}
        </div>
      </div>
      <p className="text-[10px] font-bold text-secondary-foreground line-clamp-2 leading-tight">{product.name}</p>
    </div>
  );
}
