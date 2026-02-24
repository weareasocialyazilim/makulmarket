"use client";

import React, { useState, useEffect } from 'react';
import {
  Search, Sparkles, Activity, Zap, ShoppingBag,
  MapPin, ChevronRight, CheckCircle2, Plus, ArrowRight, Mic, Package
} from 'lucide-react';
import { MARKET_CATEGORIES } from "@/lib/data";
import { useKilerContext } from '@/context/KilerContext';
import { Skeleton } from '@/components/ui/skeleton';
import { getProductImageUrl } from '@/lib/placeholder-images';
import { formatTRY } from '@/lib/utils';

// --- CUSTOM CSS FOR ANIMATIONS ---
const customStyles = `
@keyframes ping-pong {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(200%); }
}
.animate-ping-pong { animation: ping-pong 2s ease-in-out infinite; }
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

/* Profesyonel geçişler */
.fade-in-up { animation: fadeInUp 0.6s ease-out; }
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
`;

// --- MOCK DATA ---
const pulseMessages = [
  "🔥 Ayşe, Akıllı Sepet ile az önce 145 TL tasarruf etti.",
  "✨ 12 kişi şu an Fırın Köfte tarifini inceliyor.",
  "📉 Sütaş Süt son 30 günün en düşük seviyesinde!",
  "🚀 Kadıköy'de siparişler hızla artıyor."
];

const mockProducts = [
  { id: 1, name: "Sütaş Tam Yağlı Süt 1 L", price: 32.50, oldPrice: 38.00, market: "Migros", image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&q=80", pulse: "Son 1 saatte 120+ alındı", isBestPrice: true, unit: "32.50 TL / L" },
  { id: 2, name: "Mutlu Gezen Tavuk Yumurtası 15'li", price: 64.90, oldPrice: null, market: "Şok", image: "https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=200&q=80", pulse: "Bölgendeki en taze", isBestPrice: true, unit: "4.32 TL / Adet" },
  { id: 3, name: "Tahsildaroğlu Ezine Peyniri 600g", price: 185.00, oldPrice: 215.00, market: "Carrefour", image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=200&q=80", pulse: "🔥 Tükenmek üzere", isBestPrice: false, unit: "308.33 TL / Kg" },
  { id: 4, name: "Eti Karam Gurme Çikolata 50g", price: 12.50, oldPrice: 15.00, market: "A101", image: "https://images.unsplash.com/photo-1548813351-871ce2868202?w=200&q=80", pulse: "Haftanın Fırsatı", isBestPrice: true, unit: "250.00 TL / Kg" },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('market');
  const [pulseIdx, setPulseIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  const {
    products,
    isUserLoading,
    performLiveSearch,
    clearLiveSearch,
    cart,
    addToCart,
    getMinPriceData,
  } = useKilerContext();

  const cartTotal = cart.reduce((sum, item) => {
    const unit = Number(item?.product ? getMinPriceData(item.product.id).price : 0);
    return sum + (unit * Number(item?.quantity ?? 0));
  }, 0);
  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulseIdx((prev) => (prev + 1) % pulseMessages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length === 0) {
      clearLiveSearch();
      return;
    }
    if (query.length < 2) return;
    const timer = window.setTimeout(() => {
      performLiveSearch(query);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchQuery, performLiveSearch, clearLiveSearch]);

  const handleVoiceSearch = () => {
    alert("Sesli arama yakında aktif olacak!");
  };

  // --- MARKET VIEW (GELİŞTİRİLMİŞ) ---
  const MarketViewContent = () => {
    const displayProducts = products.length > 0 ? products : mockProducts;
    const filteredProducts = displayProducts.filter((product: any) =>
      activeCategory === 'all' || product.category === activeCategory
    );

    return (
      <div className="pb-32 animate-in fade-in duration-500">
        {/* HERO - DAHA TEMİZ */}
        <div className="px-4 sm:px-6 pt-8 pb-12 bg-white relative overflow-hidden">
          <div className="max-w-3xl mx-auto text-center relative z-10">
            <div className="inline-flex items-center gap-2 bg-accent/15 text-accent-foreground px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-6 border border-accent/30 shadow-sm backdrop-blur-md">
              <Zap className="w-3.5 h-3.5 text-accent fill-accent" />
              AI Alışveriş Asistanı
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter mb-4 leading-[1.1] text-foreground">
              Senin için <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">en makul olanı</span> bulalım.
            </h1>

            <p className="text-muted-foreground font-medium text-sm sm:text-base md:text-lg mb-8 max-w-xl mx-auto">
              Malzeme yaz, tarif iste veya ürün ara. Geri kalan tüm karmaşık fiyat karşılaştırmalarını biz hallederiz.
            </p>

            {/* DAHA PROFESYONEL ARAMA */}
            <div className={`relative transition-all duration-500 max-w-2xl mx-auto ${isSearchFocused ? "scale-[1.02] shadow-2xl shadow-primary/20" : "shadow-xl shadow-primary/5"}`}>
              <div className="relative bg-background/90 backdrop-blur-xl rounded-full p-2 flex items-center border border-primary/20">
                <Search className="w-6 h-6 text-primary ml-4 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Süt, Yumurta veya Akşama ne yapsam?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className="w-full bg-transparent border-none outline-none px-4 py-4 text-base font-medium h-12 placeholder:text-muted-foreground/40 text-foreground"
                />
                <button
                  onClick={handleVoiceSearch}
                  className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors flex-shrink-0 mr-1"
                >
                  <Mic className="w-4 h-4" />
                </button>
                <button className="bg-foreground text-background rounded-full h-12 px-6 font-black shadow-md shadow-primary/20 flex items-center gap-2 flex-shrink-0 hover:scale-105 transition-transform">
                  <Sparkles className="w-4 h-4" />
                  Bul
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4">
          {/* CATEGORIES */}
          <div className="flex overflow-x-auto gap-3 no-scrollbar pb-6 select-none -mt-4 relative z-20">
            {MARKET_CATEGORIES.map((cat, i) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-shrink-0 px-5 py-3 rounded-2xl font-bold text-sm transition-all shadow-sm border ${
                  activeCategory === cat.id
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-foreground border-primary/10 hover:border-primary/30'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mb-4 mt-2">
            <h2 className="text-xl font-black text-foreground flex items-center gap-2">
              <Activity className="w-5 h-5 text-accent" />
              Canlı Fiyatlar
            </h2>
            <button className="text-primary font-bold text-sm flex items-center gap-1 hover:underline">
              Tümünü Gör <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* PRODUCTS GRID - DAHA ODAKLI */}
          {isUserLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-64 w-full rounded-3xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredProducts.slice(0, 8).map((product: any) => {
                const minPriceData = getMinPriceData(product.id);
                const currentPrice = Number(product.price ?? minPriceData.price ?? 0);
                const currentOldPrice = Number(product.oldPrice ?? minPriceData.oldPrice ?? 0);
                const currentMarket = product.market ?? minPriceData.market ?? 'En Uygun';
                const displayName = product.name ?? product.title ?? 'Ürün';
                const displayImage = getProductImageUrl(product.image ?? product.imageUrl ?? 'p1');
                return (
                <div
                  key={product.id}
                  className="bg-background rounded-3xl p-3 shadow-sm hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 border border-primary/10 group cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-square rounded-2xl bg-muted/50 mb-3 overflow-hidden flex items-center justify-center p-4">
                    {displayImage ? (
                      <img
                        src={displayImage}
                        alt={displayName}
                        className="object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                      <Package className="w-12 h-12 text-muted-foreground/30" />
                    )}

                    {product.isBestPrice && (
                      <div className="absolute bottom-2 left-2 bg-primary text-primary-foreground text-[9px] font-black px-1.5 py-0.5 rounded flex items-center gap-1 shadow-md">
                        <CheckCircle2 className="w-3 h-3" />
                        En İyi Fiyat
                      </div>
                    )}

                    <button
                      onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                      className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-background text-primary flex items-center justify-center shadow-lg border border-primary/20 hover:bg-primary hover:text-background transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 flex flex-col px-1">
                    <h3 className="font-bold text-xs sm:text-sm leading-tight mb-1 text-foreground line-clamp-2">
                      {displayName}
                    </h3>

                    <div className="mt-auto pt-2">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg font-black text-primary">{formatTRY(currentPrice)}</span>
                        {currentOldPrice > 0 && (
                          <span className="text-[10px] text-foreground/40 line-through font-bold">
                            {formatTRY(currentOldPrice)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold text-accent bg-accent/10 px-1.5 py-0.5 rounded uppercase tracking-wider">
                          {currentMarket}
                        </span>
                        <span className="text-[9px] font-medium text-foreground/50">
                          {product.unit || product.volume || 'Adet'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )})}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <style>{customStyles}</style>
      <div className="min-h-screen bg-background text-foreground font-sans overflow-x-hidden selection:bg-primary/30">
        {/* THE PULSE */}
        <div className="bg-foreground text-background text-[11px] sm:text-xs font-bold py-2.5 px-4 flex items-center justify-center gap-2 overflow-hidden relative z-50 shadow-md">
          <Activity className="w-3.5 h-3.5 text-accent animate-pulse flex-shrink-0" />
          <span className="animate-in fade-in slide-in-from-bottom-2 duration-500 text-center truncate" key={pulseIdx}>
            {pulseMessages[pulseIdx]}
          </span>
        </div>

        {/* GLASS HEADER */}
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-primary/20 transition-all">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('market')}>
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
                <Sparkles className="w-5 h-5 text-background" />
              </div>
              <span className="text-xl font-black tracking-tighter leading-none text-foreground">Makul</span>
            </div>

            <div className="flex items-center gap-4">
              <button className="hidden sm:flex items-center gap-1.5 bg-background/60 px-3 py-1.5 rounded-full border border-primary/20 text-xs font-bold hover:bg-background transition-colors">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                Konum Seç
              </button>

              <div className="relative cursor-pointer hover:scale-105 transition-transform" onClick={() => setActiveTab('cart')}>
                <div className="w-10 h-10 bg-background rounded-full flex items-center justify-center shadow-sm border border-primary/20">
                  <ShoppingBag className="w-5 h-5 text-foreground" />
                </div>
                {cartItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-background shadow-sm animate-in zoom-in">
                    {cartItemsCount}
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT AREA */}
        <main className="relative z-10">
          {activeTab === 'market' && <MarketViewContent />}

          {activeTab === 'cart' && (
            <div className="max-w-2xl mx-auto px-4 py-8 text-center animate-in fade-in zoom-in-95 duration-300">
              <div className="bg-background rounded-3xl p-8 shadow-xl border border-primary/20">
                <ShoppingBag className="w-16 h-16 text-primary/30 mx-auto mb-4" />
                <h2 className="text-2xl font-black text-foreground mb-2">Sepetiniz</h2>
                <p className="text-foreground/60 font-medium mb-6">
                  Seçtiğiniz ürünler burada listelenecek.
                </p>
                <button
                  onClick={() => setActiveTab('market')}
                  className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-black"
                >
                  Alışverişe Dön
                </button>
              </div>
            </div>
          )}
        </main>

        {/* FLOATING SMART CART NOTIFICATION */}
        {cartItemsCount > 0 && activeTab === 'market' && (
          <div className="fixed bottom-20 sm:bottom-6 left-0 right-0 px-4 z-50 pointer-events-none animate-in slide-in-from-bottom-10 duration-500">
            <div className="max-w-2xl mx-auto pointer-events-auto">
              <div className="bg-background/95 backdrop-blur-2xl rounded-3xl p-3 shadow-[0_20px_40px_-15px_rgba(142,182,155,0.4)] border border-primary/40 flex items-center justify-between gap-4 transform transition-all hover:scale-[1.01]">
                <div className="flex items-center gap-3 px-2">
                  <div className="w-12 h-12 bg-accent/20 rounded-2xl flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-accent fill-accent" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-primary uppercase tracking-widest leading-none mb-1">
                      Analiz Ediliyor
                    </p>
                    <p className="text-sm font-bold text-foreground leading-none">
                      <span className="text-lg font-black">{cartItemsCount}</span> Ürün • {cartTotal.toFixed(2)}₺
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('cart')}
                  className="bg-foreground text-background px-5 sm:px-6 py-3.5 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-muted transition-all shadow-lg flex-shrink-0"
                >
                  Kârı Gör <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
