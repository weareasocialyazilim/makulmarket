"use client";

import { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import MarketView from "@/components/app/MarketView";
import { PRODUCTS, MARKET_CATEGORIES } from "@/lib/data";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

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
      
      {/* === Market View Section === */}
      <MarketView 
        products={PRODUCTS} 
        categories={MARKET_CATEGORIES}
        searchQuery={searchQuery}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />
    </div>
  );
}
