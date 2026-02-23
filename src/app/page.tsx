"use client";

import { useEffect, useState } from 'react';
import { Search, Sparkles, GitCompare, MapPin, DatabaseZap, Scale, ChevronDown, ChevronUp, EyeOff, RotateCcw } from 'lucide-react';
import MarketView from "@/components/app/MarketView";
import { MARKET_CATEGORIES } from "@/lib/data";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useKilerContext } from '@/context/KilerContext';
import { Skeleton } from '@/components/ui/skeleton';

const INTRO_HIDDEN_KEY = 'makul_home_intro_hidden_v1';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [isIntroHidden, setIsIntroHidden] = useState(false);
  const [isIntroExpanded, setIsIntroExpanded] = useState(false);
  const [isIntroReady, setIsIntroReady] = useState(false);

  const { products, isUserLoading, performLiveSearch, clearLiveSearch, isLiveSearching } = useKilerContext();

  useEffect(() => {
    try {
      const hidden = localStorage.getItem(INTRO_HIDDEN_KEY) === '1';
      setIsIntroHidden(hidden);
    } catch {
      setIsIntroHidden(false);
    } finally {
      setIsIntroReady(true);
    }
  }, []);

  const handleSearch = () => {
    if (searchQuery.trim().length >= 2) {
      performLiveSearch(searchQuery);
    } else if (searchQuery.trim().length === 0) {
      clearLiveSearch();
    }
  };

  const hideIntroPermanently = () => {
    try {
      localStorage.setItem(INTRO_HIDDEN_KEY, '1');
    } catch {}
    setIsIntroHidden(true);
    setIsIntroExpanded(false);
  };

  const restoreIntro = () => {
    try {
      localStorage.removeItem(INTRO_HIDDEN_KEY);
    } catch {}
    setIsIntroHidden(false);
  };

  const shouldShowIntroControls = !searchQuery && isIntroReady;
  const shouldShowIntroDetails = shouldShowIntroControls && !isIntroHidden && isIntroExpanded;

  return (
    <div className="animate-in fade-in duration-500">
      <div className="px-6 pt-6 pb-6 bg-gradient-to-br from-background via-emerald-50/40 to-background border-b border-border/60">
        <div className="max-w-2xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <Sparkles className="w-6 h-6 text-primary" />
            <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
              Akıllı Alışverişe Başla
            </h1>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground mb-5 max-w-lg mx-auto">
            Market fiyatlarını karşılaştır, en ucuz sepeti anında oluştur ve kâr et.
          </p>
          <div className="relative max-w-lg mx-auto">
            <Input
              type="text"
              placeholder="Hangi ürünü arıyorsunuz? (Örn: Süt, Domates...)"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.length === 0) clearLiveSearch();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearch();
              }}
              className="w-full text-base rounded-full py-4 pl-12 pr-32 sm:pr-28 h-14 border-2 focus-visible:ring-primary/20 focus-visible:ring-4 bg-white/70 backdrop-blur-sm"
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Button
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full h-10 px-6 font-bold shadow-lg shadow-primary/20"
              disabled={isLiveSearching}
              onClick={handleSearch}
            >
              {isLiveSearching ? "Aranıyor..." : "Ara"}
            </Button>
          </div>
        </div>
      </div>

      {shouldShowIntroControls && (
        <div className="max-w-5xl mx-auto px-6 mt-5">
          {!isIntroHidden ? (
            <div className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50/70 p-4 sm:p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <span className="inline-flex items-center rounded-full bg-white/80 border border-emerald-200 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-700">
                    Kısa Tanıtım
                  </span>
                  <p className="mt-2 text-sm font-semibold text-secondary-foreground">
                    İstersen detayları aç, istersen direkt ürünlere geç.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 text-xs font-black"
                    onClick={() => setIsIntroExpanded(prev => !prev)}
                  >
                    {isIntroExpanded ? <ChevronUp className="w-4 h-4 mr-1" /> : <ChevronDown className="w-4 h-4 mr-1" />}
                    {isIntroExpanded ? 'Tanıtımı Kapat' : 'Tanıtımı Aç'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-9 text-xs font-black text-muted-foreground hover:text-foreground"
                    onClick={hideIntroPermanently}
                  >
                    <EyeOff className="w-4 h-4 mr-1" />
                    Bir Daha Gösterme
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed bg-card p-3 flex items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-muted-foreground font-semibold">
                Tanıtım alanı gizlendi. İstediğin zaman tekrar açabilirsin.
              </p>
              <Button type="button" variant="outline" className="h-8 text-xs font-black" onClick={restoreIntro}>
                <RotateCcw className="w-3.5 h-3.5 mr-1" />
                Tanıtımı Göster
              </Button>
            </div>
          )}
        </div>
      )}

      {shouldShowIntroDetails && (
        <>
          <div className="max-w-5xl mx-auto px-6 mt-6 mb-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50/70 p-5 sm:p-6 shadow-sm">
              <span className="inline-flex items-center rounded-full bg-white/80 border border-emerald-200 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-700">
                Keşfet
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl font-black text-foreground tracking-tight">Senin İçin Seçtiklerimiz</h2>
              <p className="mt-1 text-sm text-secondary-foreground font-medium">
                En popüler ürünlerde bugün en makul fiyatları öne çıkardık.
              </p>
            </div>
          </div>

          <div className="py-12 bg-background">
            <div className="max-w-5xl mx-auto px-6">
              <div className="text-center mb-10">
                <h2 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                  Neden Makul Market?
                </h2>
                <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
                  Veri altyapımız ve benzersiz özelliklerimizle alışveriş deneyimini yeniden tanımlıyoruz.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                    <GitCompare className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-foreground mb-1">Şeffaf Fiyat Karşılaştırması</h3>
                    <p className="text-sm text-secondary-foreground">
                      Her ürün için tüm market fiyatlarını tek ekranda gör, en akıllı kararı anında ver.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-foreground mb-1">Konuma Özel Fiyatlar</h3>
                    <p className="text-sm text-secondary-foreground">
                      Sana en yakın marketlerdeki güncel fiyatları keşfet, size özel fırsatları yakala.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                    <DatabaseZap className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-foreground mb-1">Güvenilir ve Anlık Veri</h3>
                    <p className="text-sm text-secondary-foreground">
                      Milyonlarca fiyat verisi, algoritmalarla anlık işlenir ve sana en doğru bilgiyi sunmak için sürekli doğrulanır.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Scale className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-foreground mb-1">Gerçek Maliyet Hesabı</h3>
                    <p className="text-sm text-secondary-foreground">
                      Farklı gramajlar seni yanıltmasın. Ürünleri birim fiyatlarına göre sıralayarak en adil karşılaştırmayı yap.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="border-t border-border">
        {isUserLoading ? (
          <div className="p-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-3xl" />)}
            </div>
          </div>
        ) : (
          <MarketView
            products={products}
            categories={MARKET_CATEGORIES}
            searchQuery={searchQuery}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
        )}
      </div>
    </div>
  );
}
