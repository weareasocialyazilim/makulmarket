"use client";

import { useState } from 'react';
import { Search, Sparkles, GitCompare, MapPin, DatabaseZap, Scale } from 'lucide-react';
import MarketView from "@/components/app/MarketView";
import { MARKET_CATEGORIES } from "@/lib/data";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useKilerContext } from '@/context/KilerContext';
import { Skeleton } from '@/components/ui/skeleton';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const { products, isUserLoading, performLiveSearch, clearLiveSearch, isLiveSearching } = useKilerContext();

  const handleSearch = () => {
    if (searchQuery.trim().length >= 2) {
      performLiveSearch(searchQuery);
    } else if (searchQuery.trim().length === 0) {
      clearLiveSearch();
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      {/* === Hero Section === */}
      <div className="p-6 pt-8 pb-10 bg-gradient-to-br from-background via-emerald-50/50 to-background">
        <div className="max-w-2xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-8 h-8 text-primary animate-pulse" />
            <h1 className="text-4xl sm:text-5xl font-black text-foreground tracking-tighter">
              Akıllı Alışverişe Başla
            </h1>
          </div>
          <p className="text-base sm:text-lg text-muted-foreground mb-8 max-w-md mx-auto">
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
              className="w-full text-base rounded-full py-4 pl-12 pr-32 sm:pr-28 h-16 border-2 focus-visible:ring-primary/20 focus-visible:ring-4 bg-white/50 backdrop-blur-sm"
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Button
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full h-12 px-6 font-bold shadow-lg shadow-primary/20"
              disabled={isLiveSearching}
              onClick={handleSearch}
            >
              {isLiveSearching ? "Aranıyor..." : "Ara"}
            </Button>
          </div>
        </div>
      </div>

      {!searchQuery && (
        <div className="max-w-5xl mx-auto px-6 mt-8 mb-2 animate-in fade-in slide-in-from-bottom-2 duration-700">
          <div className="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50/70 p-5 sm:p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center rounded-full bg-white/80 border border-emerald-200 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-700">
                  Keşfet
                </span>
                <h2 className="mt-3 text-2xl sm:text-3xl font-black text-foreground tracking-tight">Senin İçin Seçtiklerimiz</h2>
                <p className="mt-1 text-sm text-secondary-foreground font-medium">
                  En popüler ürünlerde bugün en makul fiyatları öne çıkardık.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === Platform Features Section === */}
      <div className="py-16 bg-background">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-foreground tracking-tight">
              Neden Makul Market?
            </h2>
            <p className="mt-2 text-lg text-muted-foreground max-w-2xl mx-auto">
              Veri altyapımız ve benzersiz özelliklerimizle alışveriş deneyimini yeniden tanımlıyoruz.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex gap-5">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <GitCompare className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-black text-foreground mb-1">Şeffaf Fiyat Karşılaştırması</h3>
                <p className="text-sm text-secondary-foreground">
                  Her ürün için tüm market fiyatlarını tek ekranda gör, en akıllı kararı anında ver.
                </p>
              </div>
            </div>
            <div className="flex gap-5">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-black text-foreground mb-1">Konuma Özel Fiyatlar</h3>
                <p className="text-sm text-secondary-foreground">
                  Sana en yakın marketlerdeki güncel fiyatları keşfet, size özel fırsatları yakala.
                </p>
              </div>
            </div>
            <div className="flex gap-5">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <DatabaseZap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-black text-foreground mb-1">Güvenilir ve Anlık Veri</h3>
                <p className="text-sm text-secondary-foreground">
                  Milyonlarca fiyat verisi, algoritmalarla anlık işlenir ve sana en doğru bilgiyi sunmak için sürekli doğrulanır.
                </p>
              </div>
            </div>
            <div className="flex gap-5">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Scale className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-black text-foreground mb-1">Gerçek Maliyet Hesabı</h3>
                <p className="text-sm text-secondary-foreground">
                  Farklı gramajlar seni yanıltmasın. Ürünleri birim fiyatlarına (KG/LT) göre sıralayarak en adil karşılaştırmayı yap.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* === Market View Section === */}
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
