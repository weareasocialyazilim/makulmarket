"use client";

import { useEffect, useState } from "react";
import { Search, Sparkles, Zap, Mic } from "lucide-react";
import MarketView from "@/components/app/MarketView";
import { MARKET_CATEGORIES } from "@/lib/data";
import { useKilerContext } from "@/context/KilerContext";

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");

  const { products, performLiveSearch, clearLiveSearch } = useKilerContext();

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
    // Placeholder: Web Speech API daha sonra entegre edilecek.
    // Şimdilik stabil davranış için no-op.
  };

  return (
    <div className="bg-background text-foreground">
      <section className="px-4 sm:px-6 pt-8 pb-10 bg-white relative overflow-hidden">
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-accent/15 text-accent-foreground px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-6 border border-accent/30 shadow-sm backdrop-blur-md">
            <Zap className="w-3.5 h-3.5 text-accent fill-accent" />
            AI Alışveriş Asistanı
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter mb-4 leading-[1.1] text-foreground">
            Senin için{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              en makul olanı
            </span>{" "}
            bulalım.
          </h1>

          <p className="text-muted-foreground font-medium text-sm sm:text-base md:text-lg mb-8 max-w-xl mx-auto">
            Malzeme yaz, ürün ara. Karmaşık fiyat karşılaştırmalarını sistem otomatik yönetir.
          </p>

          <div
            className={`relative transition-all duration-300 max-w-2xl mx-auto ${
              isSearchFocused ? "scale-[1.01] shadow-xl shadow-primary/15" : "shadow-md shadow-primary/5"
            }`}
          >
            <div className="relative bg-background/90 backdrop-blur-xl rounded-full p-2 flex items-center border border-primary/20">
              <Search className="w-5 h-5 text-primary ml-4 flex-shrink-0" />
              <input
                type="text"
                placeholder="Süt, yumurta veya akşama ne yapsam?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="w-full bg-transparent border-none outline-none px-3 py-3 text-base font-medium h-11 placeholder:text-muted-foreground/50 text-foreground"
              />
              <button
                onClick={handleVoiceSearch}
                className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors flex-shrink-0 mr-1"
                aria-label="Sesli arama"
              >
                <Mic className="w-4 h-4" />
              </button>
              <button
                className="bg-foreground text-background rounded-full h-11 px-5 font-black shadow-md shadow-primary/20 flex items-center gap-2 flex-shrink-0"
                aria-label="Ara"
              >
                <Sparkles className="w-4 h-4" />
                Ara
              </button>
            </div>
          </div>
        </div>
      </section>

      <MarketView
        products={products}
        categories={MARKET_CATEGORIES}
        searchQuery={searchQuery}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />
    </div>
  );
}

