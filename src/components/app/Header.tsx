"use client";

import Link from "next/link";
import { useRouter, usePathname } from 'next/navigation';
import { MapPin, ShoppingBag, ShoppingCart, Activity, Sparkles, Trash2, X, Plus, Minus, Lock, Settings, ShoppingBasket } from "lucide-react";
import { useKilerContext } from "@/context/KilerContext";
import { cn, formatTRY } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "../ui/button";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { getImageUrl, getProductImageUrl } from "@/lib/placeholder-images";
import { AddressIcon } from "@/components/app/AddressIcon";
import { getCartNutritionContribution } from "@/lib/product-utils";

export default function Header() {
  const { user, userProfile, cart, isCartOpen, openCart, closeCart, updateCartQuantity, openCompare, getMinPriceData, clearCart, removeFromCart, addresses, selectedAddressId, selectAddress } = useKilerContext();
  const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const router = useRouter();
  const pathname = usePathname();

  const selectedAddress = useMemo(() => addresses.find(a => a.id === selectedAddressId), [addresses, selectedAddressId]);

  const cartNutritionSummary = useMemo(() => {
    let protein = 0, carbs = 0, fat = 0, kcal = 0;
    cart.forEach(item => {
      if (item.product.nutrition) {
         const contribution = getCartNutritionContribution(item.product, item.quantity);
         protein += contribution.protein;
         carbs += contribution.carbs;
         fat += contribution.fat;
         kcal += contribution.kcal;
      }
    });
    return { 
        protein: Math.round(protein),
        carbs: Math.round(carbs),
        fat: Math.round(fat),
        kcal: Math.round(kcal)
    };
  }, [cart]);

  const handleShopNow = () => {
    closeCart();
    if (pathname !== '/') {
      router.push('/');
    }
  };

  const handleProfileNav = () => {
    router.push('/profil');
  };

  const topTabs = [
    { name: 'Market', href: '/' },
    { name: 'Tarifler', href: '/tarifler' },
    { name: 'Planlayıcı', href: '/planlayici' },
    { name: 'Profil', href: '/profil' },
  ];

  const isTabActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/tarifler') return pathname.startsWith('/tarifler') || pathname.startsWith('/recipes');
    if (href === '/planlayici') return pathname.startsWith('/planlayici');
    if (href === '/profil') {
      return pathname.startsWith('/profil')
        || pathname.startsWith('/profile')
        || pathname.startsWith('/gizlilik-politikasi')
        || pathname.startsWith('/uyelik-sozlesmesi')
        || pathname.startsWith('/cerez-politikasi');
    }
    return false;
  };

  return (
    <header className="z-30 bg-card/80 backdrop-blur-xl shadow-sm border-b flex-shrink-0">
      <div className="flex items-center justify-between px-3 sm:px-5 py-3 sm:py-4 max-w-5xl mx-auto">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 cursor-pointer hover:scale-[1.02] transition-transform select-none min-w-0" aria-label="Makul Market anasayfa">
            <div className={cn(
              "w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shadow-lg relative overflow-hidden flex-shrink-0",
              "bg-gradient-to-br from-primary to-emerald-700 shadow-primary/30 border border-primary/20"
            )}>
              <ShoppingBasket className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.4} />
            </div>
            <div className="flex flex-col min-w-0">
              <h1 className="text-lg sm:text-xl font-black text-foreground tracking-tighter leading-none truncate">
                <span className="text-primary">Makul</span> Market
              </h1>
              <span className="hidden sm:inline text-[9px] font-bold text-emerald-600 uppercase tracking-widest mt-0.5">
                Fiyatları Kıyasla, Kâr Et
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center rounded-2xl bg-secondary/70 p-1.5 gap-1.5 border border-border/60 shadow-sm">
            {topTabs.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "rounded-xl px-4 py-2 text-sm lg:text-[15px] font-black tracking-wide transition-all",
                  isTabActive(tab.href)
                    ? "bg-card text-primary shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-card/80"
                )}
              >
                {tab.name}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center bg-card/50 backdrop-blur-md rounded-full shadow-sm border px-2.5 sm:px-3 py-1.5 cursor-pointer hover:bg-secondary transition-colors select-none h-auto">
                <MapPin className="w-4 h-4 text-primary mr-1.5" />
                <span className="text-[11px] sm:text-xs font-bold text-secondary-foreground truncate max-w-[86px] sm:max-w-[100px]">
                  {user ? (selectedAddress ? selectedAddress.name : 'Adres Seç') : 'Konum Seç'}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64 p-0" align="end">
              {user ? (
                <>
                  <div className="p-2">
                    <DropdownMenuLabel className="px-2">Teslimat Adresi</DropdownMenuLabel>
                    
                    {addresses.length > 0 ? (
                      <>
                        <DropdownMenuSeparator />
                        {addresses.map(address => (
                          <DropdownMenuItem key={address.id} onSelect={() => selectAddress(address.id)} className={cn("cursor-pointer", address.id === selectedAddressId && "bg-secondary")}>
                            <AddressIcon icon={address.icon} className="w-4 h-4 mr-2" />
                            <span>{address.name}</span>
                          </DropdownMenuItem>
                        ))}
                      </>
                    ) : (
                      <p className="px-2 py-4 text-center text-xs text-muted-foreground">Henüz kayıtlı adresiniz yok.</p>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  <div className="p-2">
                    <DropdownMenuItem onSelect={handleProfileNav} className="cursor-pointer">
                      <Settings className="w-4 h-4 mr-2" />
                      <span>Adresleri Yönet</span>
                    </DropdownMenuItem>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-4 pb-2 text-center">
                    <Lock className="w-10 h-10 text-primary/30 mx-auto mb-4" />
                    <p className="text-sm font-bold text-foreground mb-1">Adresleri Yönetin</p>
                    <p className="text-xs text-muted-foreground mb-4">Adreslerinizi görmek ve teslimat seçimi yapmak için lütfen giriş yapın.</p>
                  </div>
                   <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onSelect={handleProfileNav}
                    className="m-2 h-9 justify-center cursor-pointer bg-primary text-primary-foreground font-bold focus:bg-primary/90 focus:text-primary-foreground">
                      Giriş Yap & Kayıt Ol
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover open={isCartOpen} onOpenChange={(open) => !open && closeCart()}>
            <PopoverTrigger asChild>
               <Button onClick={openCart} size="icon" variant="outline" className="relative rounded-full h-10 w-10 sm:h-11 sm:w-11 border-border/80 shadow-sm">
                <ShoppingBag className="w-5 h-5 text-foreground/80"/>
                {cartTotalItems > 0 && <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-background font-black animate-in zoom-in duration-300">{cartTotalItems}</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[calc(100vw-32px)] sm:w-96 p-0 mr-4 mt-2 rounded-3xl" align="end">
              <div className="flex flex-col max-h-[70dvh]">
                 <div className="p-6 flex flex-row items-center justify-between border-b">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                        <ShoppingCart className="w-5 h-5 text-primary"/>
                        </div>
                        <div>
                        <h3 className="font-black text-xl leading-none">Sepetim</h3>
                        <p className="text-xs font-bold text-muted-foreground mt-1">{cartTotalItems} ürün eklendi</p>
                        </div>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-5">
                {cart.length === 0 ? (
                    <div className="text-center py-10 flex flex-col items-center justify-center h-full">
                    <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mb-6"><ShoppingBag className="w-10 h-10 text-primary/20" /></div>
                    <h3 className="text-xl font-black text-foreground mb-2">Sepetiniz Bomboş!</h3>
                    <p className="text-sm text-muted-foreground mb-8 max-w-[250px]">En uygun fiyatlı ürünleri keşfetmek için markete dönün.</p>
                    <Button onClick={handleShopNow} className="px-8 py-4 h-auto rounded-2xl font-black text-lg">Alışverişe Başla</Button>
                    </div>
                ) : (
                    <div className="space-y-4">
                    <div className="bg-primary/5 border border-primary/10 rounded-2xl p-3 flex flex-col gap-2 shadow-sm">
                        <div className="flex items-center gap-2 text-primary/80"><Activity className="w-4 h-4" /><span className="font-black text-xs">Sepet Toplam Besin Değerleri</span></div>
                        <div className="flex justify-around text-center">
                            <div><p className="text-primary font-black text-base">{cartNutritionSummary.kcal}</p><p className="text-[10px] uppercase text-primary/60 font-bold">Kcal</p></div>
                            <div><p className="text-primary font-black text-base">{cartNutritionSummary.protein}g</p><p className="text-[10px] uppercase text-primary/60 font-bold">Protein</p></div>
                            <div><p className="text-primary font-black text-base">{cartNutritionSummary.carbs}g</p><p className="text-[10px] uppercase text-primary/60 font-bold">Karbonhidrat</p></div>
                            <div><p className="text-primary font-black text-base">{cartNutritionSummary.fat}g</p><p className="text-[10px] uppercase text-primary/60 font-bold">Yağ</p></div>
                        </div>
                    </div>
                    <div className="space-y-3">
                        {cart.map(item => {
                        const { price } = getMinPriceData(item.product.id);
                        return (
                            <div key={item.product.id} className="flex gap-3 bg-card p-3 rounded-2xl shadow-sm border items-center">
                            <div className="w-16 h-16 bg-secondary rounded-xl p-1 flex-shrink-0 border"><CartThumb src={item.product.image} alt={item.product.name} /></div>
                            <div className="flex-1 pr-2"><h4 className="text-sm font-bold text-foreground leading-tight">{item.product.name}</h4><div className="text-primary font-black text-base">{formatTRY(price)}</div></div>
                            <div className="flex items-center bg-secondary rounded-xl border p-0.5">
                                <Button onClick={() => updateCartQuantity(item.product.id, -1)} size="icon" variant="ghost" className="h-8 w-8 rounded-lg disabled:opacity-50" disabled={item.quantity <= 1}>
                                <Minus className="w-4 h-4" />
                                </Button>
                                <span className="font-black text-sm w-6 text-center">{item.quantity}</span>
                                <Button onClick={() => updateCartQuantity(item.product.id, 1)} size="icon" variant="ghost" className="h-8 w-8 rounded-lg"><Plus className="w-4 h-4" /></Button>
                            </div>
                            <Button onClick={() => removeFromCart(item.product.id)} size="icon" variant="ghost" className="h-9 w-9 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                                <Trash2 className="w-4 h-4" />
                            </Button>
                            </div>
                        );
                        })}
                    </div>
                    </div>
                )}
                </div>

                {cart.length > 0 && (
                <div className="p-5 bg-card border-t pb-safe shadow-[0_-10px_20px_rgba(0,0,0,0.02)] z-10">
                    <div className="flex gap-2">
                    <Button onClick={() => { closeCart(); openCompare(); }} className="w-full h-16 text-lg font-black rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-primary/30">Piyasa Fiyatlarını Analiz Et <Sparkles className="w-5 h-5" /></Button>
                    <Button onClick={clearCart} size="icon" variant="outline" className="h-16 w-16 text-destructive rounded-2xl flex-shrink-0 shadow-sm"><Trash2 className="w-6 h-6"/></Button>
                    </div>
                </div>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
}

function CartThumb({ src, alt }: { src: string; alt: string }) {
  const [imgSrc, setImgSrc] = useState(getProductImageUrl(src));

  useEffect(() => {
    setImgSrc(getProductImageUrl(src));
  }, [src]);

  return (
    <Image
      src={imgSrc}
      alt={alt}
      width={64}
      height={64}
      className="w-full h-full object-contain mix-blend-multiply"
      onError={() => setImgSrc(getImageUrl('p1'))}
    />
  );
}
