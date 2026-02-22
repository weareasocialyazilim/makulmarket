"use client";

import { useMemo, useState } from 'react';
import { Search, Filter, Megaphone } from 'lucide-react';
import { useFilteredProducts } from '@/lib/hooks';
import ProductCard from './ProductCard';
import type { Product, MarketCategory } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAppContext } from '@/context/KilerContext';

interface MarketViewProps {
  products: Product[];
  categories: MarketCategory[];
  searchQuery: string;
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

export default function MarketView({ products, categories, searchQuery, activeCategory, onCategoryChange }: MarketViewProps) {
  const [marketSort, setMarketSort] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  
  const { getMinPriceData } = useAppContext();

  const filteredProducts = useFilteredProducts(products, searchQuery, activeCategory, marketSort, getMinPriceData, categories);
  
  const activeCategoryName = useMemo(() => {
    if (searchQuery) return `Arama Sonuçları: "${searchQuery}"`;
    const category = categories.find(c => c.id === activeCategory);
    return category ? category.name : "Tüm Ürünler";
  }, [searchQuery, activeCategory, categories]);

  return (
    <div className="flex flex-col md:flex-row h-full">
      <div className="w-full md:w-64 flex-shrink-0 md:sticky md:top-0 z-20 bg-background pt-2 md:h-full md:max-h-full md:overflow-y-auto md:border-r border-border/60">
        <div className="px-5 md:px-5 mt-4 mb-2">
          <h3 className="text-xs font-black text-secondary-foreground uppercase tracking-widest mb-3 hidden md:block px-4 md:px-0">Kategoriler</h3>
          <div className="flex overflow-x-auto px-4 md:px-0 gap-2 md:flex-col no-scrollbar pb-2 select-none">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => onCategoryChange(cat.id)}
                className={cn(
                  'flex items-center gap-3 flex-shrink-0 md:w-full px-4 py-2.5 rounded-xl transition-all duration-300 font-bold text-sm active:scale-95',
                  activeCategory === cat.id ? 'bg-primary text-primary-foreground shadow-md' : 'bg-card text-card-foreground border hover:border-primary/20 hover:bg-primary/5'
                )}
              >
                <span className="text-xl">{cat.icon}</span> {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 p-5">
        {!searchQuery && activeCategory === 'all' && (
          <div className="mb-6 bg-gradient-to-r from-amber-400 to-orange-500 rounded-3xl p-5 shadow-lg shadow-orange-500/20 text-white flex items-center justify-between overflow-hidden relative select-none cursor-pointer hover:scale-[1.01] transition-transform">
             <div className="absolute right-0 top-0 opacity-20 transform translate-x-4 -translate-y-4">
               <Megaphone className="w-32 h-32 text-white/50 animate-pulse" />
             </div>
             <div className="relative z-10">
               <span className="bg-white/20 px-2 py-1 rounded-[10px] text-[10px] font-black uppercase tracking-widest mb-2 inline-block shadow-sm">Haftanın Fırsatı</span>
               <h2 className="text-2xl font-black leading-tight mb-1">Temel Gıdada<br/>Dev İndirimler</h2>
               <p className="text-sm font-medium text-amber-50">Marketleri kıyasla, en ucuzunu sepetine at.</p>
             </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-black text-foreground tracking-tight">{activeCategoryName}</h2>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="text-xs font-black text-primary bg-primary/10 px-3 py-2 h-auto rounded-lg flex items-center gap-1.5 uppercase tracking-wide hover:bg-primary/20 hover:text-primary">
                <Filter className="w-3.5 h-3.5" />
                {marketSort === 'default' ? 'Önerilen Sıralama' : marketSort === 'price_asc' ? 'En Düşük Fiyat' : 'En Yüksek Fiyat'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setMarketSort('default')} className={cn(marketSort === 'default' && 'font-bold bg-secondary')}>Önerilen</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMarketSort('price_asc')} className={cn(marketSort === 'price_asc' && 'font-bold bg-secondary')}>En Düşük Fiyat</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMarketSort('price_desc')} className={cn(marketSort === 'price_desc' && 'font-bold bg-secondary')}>En Yüksek Fiyat</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center bg-card rounded-3xl border">
            <Search className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-black text-foreground">Ürün bulunamadı</h3>
            <p className="text-sm text-muted-foreground font-medium mt-1">Lütfen farklı bir kategori veya kelime deneyin.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </div>
    </div>
  );
}
