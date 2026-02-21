"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useKiler } from "@/context/KilerContext";
import { Store, ChefHat, User, ShoppingBag, Sparkles, AlertCircle } from "lucide-react";
import { useCartOptimization } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export default function BottomNav() {
  const { cart, openCart, isCartOpen, isCompareOpen, priceMatrix } = useKiler();
  const pathname = usePathname();

  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const { comparisonResults, bestValidTotal } = useCartOptimization(cart, priceMatrix);
  
  const bestSingleMarket = useMemo(() => {
    if (!comparisonResults || comparisonResults.length === 0) return null;
    return comparisonResults.find(r => r.canDeliver);
  }, [comparisonResults]);

  const cartSubTotal = useMemo(() => {
    if (!cart || !priceMatrix) return 0;
    
    // First, try to get the total from the best single market that can deliver everything
    const firstValidMarket = comparisonResults?.find(r => r.canDeliver);
    if(firstValidMarket) return firstValidMarket.productsTotal;
    
    // If no single market can deliver, calculate a total based on the absolute cheapest price for each item,
    // even if it's from different markets. This is just for display on the button.
    return cart.reduce((sum, item) => {
        const marketPrices = priceMatrix[item.product.id];
        if (!marketPrices) return sum;
        const prices = Object.values(marketPrices).map(p => p.price);
        const minPrice = Math.min(...prices);
        return sum + (minPrice * item.quantity);
    }, 0);
  }, [cart, priceMatrix, comparisonResults]);

  const tabs = [
    { name: 'Market', href: '/', icon: Store },
    { name: 'Tarifler', href: '/recipes', icon: ChefHat },
    { name: 'Profil', href: '/profile', icon: User },
  ];

  return (
    <>
      {isClient && cartTotalItems > 0 && !isCartOpen && !isCompareOpen && (
        <div className="absolute left-0 right-0 z-40 px-5 animate-in slide-in-from-bottom-5 duration-500 pointer-events-none flex justify-center cart-safe-bottom">
          <div className="w-full flex justify-center">
            <button
              onClick={openCart}
              className={cn(
                'w-full max-w-md h-16 rounded-[24px] flex items-center justify-between p-2 pr-5 shadow-2xl shadow-primary/30 active:scale-[0.98] transition-all border pointer-events-auto select-none',
                bestValidTotal > 0 ? 'bg-slate-900 border-slate-700/50 hover:bg-slate-800' : 'bg-destructive border-red-600 hover:bg-red-700'
              )}
            >
              <div className="bg-white/10 h-full px-5 rounded-2xl flex flex-col justify-center items-start border border-white/10">
                <span className="text-[9px] text-slate-100 uppercase font-black tracking-wider leading-none mb-0.5 flex items-center gap-1">
                  {bestValidTotal > 0 ? <><Sparkles className="w-2.5 h-2.5"/> En Uygun Sepet</> : <><AlertCircle className="w-2.5 h-2.5"/> Min. Tutar Gerekli</>}
                </span>
                <span className="text-lg font-black text-white leading-none">
                  ₺{bestValidTotal > 0 ? bestValidTotal.toFixed(2) : cartSubTotal.toFixed(2)}
                </span>
              </div>
              <div className="text-white font-black text-sm flex items-center gap-2.5">
                Sepeti Aç
                <div className="relative">
                  <ShoppingBag className="w-6 h-6 text-white/80" />
                  <span className="absolute -top-1 -right-2 bg-primary text-primary-foreground text-[9px] w-4 h-4 rounded-full flex items-center justify-center border border-slate-900">{cartTotalItems}</span>
                </div>
              </div>
            </button>
          </div>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 z-50 pointer-events-none flex justify-center">
        <div className="w-full bg-card/80 backdrop-blur-xl border-t pb-safe shadow-[0_-10px_40px_rgb(0,0,0,0.05)] pointer-events-auto">
          <div className="max-w-md mx-auto flex justify-around items-center h-16 px-2 select-none">
            {tabs.map((tab) => {
              const isActive = isClient && pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    'relative flex flex-col items-center justify-center w-full h-full transition-colors duration-300 active:scale-95 group',
                    isActive ? 'text-primary' : 'text-muted-foreground hover:text-primary'
                  )}
                >
                   {isActive && (
                    <span className="absolute top-0 h-0.5 w-8 bg-primary rounded-b-full animate-in fade-in zoom-in-50 duration-500" />
                  )}
                  <tab.icon
                    className={cn('w-6 h-6 mb-1 transition-transform duration-300', isActive ? 'scale-110' : 'group-hover:scale-105')}
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  <span className="text-[10px] font-black tracking-wide">{tab.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}