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
  const { products, isUserLoading } = useKilerContext();

  return (
    <div className="animate-in fade-in duration-500">
      {/* === Hero Section === */}
      <div className="p-6 pt-8 pb-10 bg-gradient-to-br from-background via-emerald-50/50 to-background">
        <div className="max-w-2xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-8 h-8 text-primary animate-pulse" />
            <h1 className="text-4xl sm:text-5xl font-black text-foreground tracking-tighter">
              Akıllı Alışveriş Başlasın
            </h1>
          </div>
          <p className="text-base sm:text-lg text-muted-foreground mb-8 max-w-md mx-auto">
            Market fiyatlarını karşılaştırın, en ucuz sepeti anında oluşturun ve tasarruf edin.
          </p>

          <div className="relative max-w-lg mx-auto">
            <Input
              type="text"
              placeholder="Hangi ürünü arıyorsunuz? (Örn: Süt, Domates...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-base rounded-full py-4 pl-12 pr-32 sm:pr-28 h-16 border-2 focus-visible:ring-primary/20 focus-visible:ring-4"
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Button 
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full h-12 px-6 font-bold shadow-lg shadow-primary/20"
              onClick={() => { /* Future: could auto-scroll to results */ }}
            >
              Ara
            </Button>
          </div>
        </div>
      </div>

      {/* === Platform Features Section === */}
      <div className="py-16 bg-background">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-foreground tracking-tight">
              Platformun Üstünlükleri
            </h2>
            <p className="mt-2 text-lg text-muted-foreground max-w-2xl mx-auto">
              Veri altyapımız ve benzersiz özelliklerimizle alışverişte devrim yaratıyoruz.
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
                  Her ürün için tüm market fiyatlarını tek ekranda görün, en akıllı kararı anında verin.
                </p>
              </div>
            </div>
            <div className="flex gap-5">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-black text-foreground mb-1">Size Özel Fiyatlar</h3>
                <p className="text-sm text-secondary-foreground">
                  Konumunuza en yakın marketlerdeki güncel fiyatları keşfedin, size özel fırsatları yakalayın.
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
                  Algoritmalarla anlık olarak işlenen milyonlarca fiyat verisi, size en doğru bilgiyi sunmak için sürekli doğrulanır.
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
                  Farklı gramajlar sizi yanıltmasın. Ürünleri kilogram veya litre gibi birim fiyatlarına göre sıralayarak en adil karşılaştırmayı yapın.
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
