"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { useKiler } from "@/context/KilerContext";
import { Store, ChefHat, User, ShoppingBag, Sparkles, AlertCircle } from "lucide-react";
import { useCartOptimization, usePriceCalculations } from "@/lib/hooks";

export default function BottomNav() {
  const { cart, openCart, isCartOpen, isCompareOpen, priceMatrix } = useKiler();
  const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const { bestValidTotal } = useCartOptimization(cart, priceMatrix);
  const { getMinPriceData } = usePriceCalculations(priceMatrix);
  const pathname = usePathname();

  const tabs = [
    { name: 'Market', id: 'market' as const, icon: Store, href: '/' },
    { name: 'Tarifler', id: 'recipes' as const, icon: ChefHat, href: '/recipes' },
    { name: 'Profil', id: 'profile' as const, icon: User, href: '/profile' },
  ];
  
  const currentTab = useMemo(() => {
    if (pathname === '/recipes') return 'recipes';
    if (pathname === '/profile') return 'profile';
    return 'market';
  }, [pathname]);

  const cartSubTotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const { price } = getMinPriceData(item.product.id);
      return sum + (price * item.quantity);
    }, 0);
  }, [cart, getMinPriceData]);

  return (
    <>
      {cartTotalItems > 0 && !isCartOpen && !isCompareOpen && (
        <div className="absolute left-0 right-0 z-40 px-5 animate-in slide-in-from-bottom-5 duration-500 pointer-events-none flex justify-center cart-safe-bottom">
          <div className="w-full flex justify-center">
            <button
              onClick={openCart}
              className={`w-full max-w-md h-16 rounded-[24px] flex items-center justify-between p-2 pr-5 shadow-2xl shadow-slate-900/30 active:scale-[0.98] transition-all border pointer-events-auto select-none ${
                bestValidTotal > 0 ? 'bg-slate-900 border-slate-700/50 hover:bg-slate-800' : 'bg-destructive border-red-600 hover:bg-red-700'
              }`}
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
        <div className="w-full bg-white/90 backdrop-blur-xl border-t border-gray-200/50 pb-safe shadow-[0_-10px_40px_rgb(0,0,0,0.06)] pointer-events-auto">
          <div className="max-w-md mx-auto flex justify-around items-center h-16 px-2 select-none">
            {tabs.map((tab) => (
              <Link
                key={tab.id}
                href={tab.href}
                className={`flex flex-col items-center justify-center w-full h-full transition-colors active:scale-95 ${
                  currentTab === tab.id ? 'text-primary' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <tab.icon
                  className={`w-6 h-6 mb-1 transition-transform ${currentTab === tab.id ? 'fill-primary/10 scale-110' : ''}`}
                  strokeWidth={currentTab === tab.id ? 2.5 : 2}
                />
                <span className="text-[10px] font-black tracking-wide">{tab.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
