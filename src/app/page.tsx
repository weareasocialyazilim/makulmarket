"use client";

import { useEffect, useState } from 'react';
import { Search, Sparkles, GitCompare, MapPin, Scale, Mic, ShoppingCart } from 'lucide-react';
import MarketView from "@/components/app/MarketView";
import { MARKET_CATEGORIES } from "@/lib/data";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useKilerContext } from '@/context/KilerContext';
import { Skeleton } from '@/components/ui/skeleton';
import AIAssistant from '@/components/app/AIAssistant';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const { products, isUserLoading, performLiveSearch, clearLiveSearch, isLiveSearching } = useKilerContext();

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
    // Qwen sesli komut entegrasyonu buraya gelecek
    alert("Sesli arama yakında aktif olacak!");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-background" />
        <div className="relative max-w-2xl mx-auto px-6 pt-12 pb-16 text-center z-10">
          <div className="inline-flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-accent" />
            <span className="text-sm font-black text-foreground">AI Alışveriş Asistanı</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-foreground tracking-tight mb-4">
            En ucuz sepet senin için hazır.
          </h1>

          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Marketleri kıyasla, tasarruf et, akıllıca alışveriş yap.
          </p>

          {/* Arama Çubuğu */}
          <div className="relative max-w-lg mx-auto">
            <div className="flex">
              <Input
                type="text"
                placeholder=""
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && performLiveSearch(searchQuery)}
                className="mm-input w-full rounded-l-full py-5 pl-5 pr-4 text-base h-14"
              />
              <Button
                variant="ghost"
                size="icon"
                className="rounded-r-full h-14 w-14"
                onClick={handleVoiceSearch}
              >
                <Mic className="w-5 h-5 text-muted-foreground" />
              </Button>
            </div>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Özellikler (Minimal İkonlar) */}
      <div className="max-w-4xl mx-auto px-6 py-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-card/60">
          <GitCompare className="w-6 h-6 text-primary" />
          <span className="text-xs font-bold text-foreground">Fiyat Kıyasla</span>
        </div>
        <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-card/60">
          <MapPin className="w-6 h-6 text-primary" />
          <span className="text-xs font-bold text-foreground">Konuma Özel</span>
        </div>
        <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-card/60">
          <Scale className="w-6 h-6 text-primary" />
          <span className="text-xs font-bold text-foreground">Birim Fiyat</span>
        </div>
        <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-card/60">
          <ShoppingCart className="w-6 h-6 text-primary" />
          <span className="text-xs font-bold text-foreground">Akıllı Sepet</span>
        </div>
      </div>

      {/* Ürünler */}
      <div className="border-t border-border">
        {isUserLoading ? (
          <div className="p-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-64 w-full rounded-3xl" />
              ))}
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

      {/* AI Asistan */}
      <AIAssistant />
    </div>
  );
}
