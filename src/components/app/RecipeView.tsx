"use client";

import { useMemo, useState } from 'react';
import { Wand2, Mic, Loader2, CookingPot, Sparkles, Star, Calendar } from 'lucide-react';
import { useKilerContext } from '@/context/KilerContext';
import RecipeCard from './RecipeCard';
import { getDailyRecipes } from '@/lib/data';
import type { Recipe, RecipeCategory } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';
import { getImageUrl } from '@/lib/placeholder-images';

interface RecipeViewProps {
  staticRecipes: Recipe[];
  categories: RecipeCategory[];
}

const RecipeCardSkeleton = () => (
  <div className="bg-card rounded-2xl shadow-sm border p-4 space-y-3 animate-pulse">
    <Skeleton className="h-36 w-full rounded-xl" />
    <div className="space-y-2">
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-1/2" />
    </div>
    <div className="flex justify-between items-center pt-3 border-t">
      <div className="flex -space-x-3">
        <Skeleton className="w-8 h-8 rounded-full" />
        <Skeleton className="w-8 h-8 rounded-full" />
        <Skeleton className="w-8 h-8 rounded-full" />
      </div>
      <Skeleton className="h-8 w-24 rounded-xl" />
    </div>
  </div>
);

const ChefThinkingStatus = () => (
  <div className="mb-4 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3">
    <div className="flex items-center gap-2 text-primary">
      <Loader2 className="w-4 h-4 animate-spin" />
      <p className="text-sm font-black">Şef tariflerini hazırlıyor...</p>
    </div>
    <div className="mt-2 flex items-center gap-1.5">
      <span className="h-1.5 w-10 rounded-full bg-primary/40 animate-pulse" />
      <span className="h-1.5 w-6 rounded-full bg-primary/60 animate-pulse [animation-delay:120ms]" />
      <span className="h-1.5 w-8 rounded-full bg-primary/30 animate-pulse [animation-delay:240ms]" />
    </div>
  </div>
);

const ChefVisualPrep = ({ items }: { items: Array<{ id: string; name: string; image: string }> }) => (
  <div className="mb-4 rounded-2xl border bg-card p-3">
    <p className="text-[11px] font-bold text-muted-foreground mb-2">Şef bu malzemeleri değerlendiriyor</p>
    <div className="flex gap-2.5 overflow-x-auto no-scrollbar">
      {items.slice(0, 3).map((item) => (
        <div key={item.id} className="flex items-center gap-2 rounded-xl border px-2 py-1.5 bg-secondary/40 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg overflow-hidden bg-white">
            <Image src={getImageUrl(item.image)} alt={item.name} width={32} height={32} className="w-full h-full object-contain" />
          </div>
          <span className="text-[11px] font-semibold text-foreground line-clamp-1 max-w-[90px]">{item.name}</span>
        </div>
      ))}
    </div>
  </div>
);


export default function RecipeView({ staticRecipes, categories }: RecipeViewProps) {
  const { generatedRecipes, products, aiPrompt, setAiPrompt, isListening, isAiGenerating, simulateVoiceTyping, handleGenerateRecipe } = useKilerContext();
  const [activeRecipeCategory, setActiveRecipeCategory] = useState('all');

  // Günlük tarifleri belirle (03:00 TR rotasyonu için getDailyRecipes kullanılır)
  const dailyRecipes = useMemo(() => getDailyRecipes(staticRecipes), [staticRecipes]);

  // Statik (günlük) tarifler — kategori filtresi uygulanır
  const filteredStaticRecipes = useMemo(() => {
    return dailyRecipes.filter(r =>
      activeRecipeCategory === 'all' || r.category === activeRecipeCategory
    );
  }, [activeRecipeCategory, dailyRecipes]);

  // AI üretilen tarifler — sadece kendi bölümünde gösterilir, ayrı tutulur
  const filteredGeneratedRecipes = useMemo(() => {
    return generatedRecipes.filter(r =>
      activeRecipeCategory === 'all' || r.category === activeRecipeCategory
    );
  }, [activeRecipeCategory, generatedRecipes]);

  const promptVisualProducts = useMemo(() => {
    const tokens = aiPrompt
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 3);

    if (!tokens.length) return products.slice(0, 3);

    const scored = products
      .map((p) => {
        const name = p.name.toLowerCase();
        const score = tokens.reduce((sum, t) => sum + (name.includes(t) ? 1 : 0), 0);
        return { product: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .filter((v) => v.score > 0)
      .slice(0, 3)
      .map((v) => v.product);

    return scored.length ? scored : products.slice(0, 3);
  }, [aiPrompt, products]);

  return (
    <div>
      {/* ─── Üst Banner & AI Giriş Alanı ─────────────────────────────── */}
      <div className="bg-card p-4 sm:p-6 rounded-b-[32px] sm:rounded-b-[40px] shadow-sm relative overflow-hidden">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <span className="text-sm font-black uppercase tracking-wider text-primary">Yapay Zeka Şefiniz</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black mb-2 leading-tight text-foreground">Ne Yemek İstersiniz?</h2>
          <p className="text-muted-foreground text-sm font-medium mb-6 max-w-md">
            Elinizdeki malzemeleri veya canınızın istediği yemeği yazın. Size özel tarif üretelim.
          </p>

          <div className="relative bg-background rounded-2xl p-2 border shadow-sm">
            <Textarea
              value={aiPrompt}
              onChange={e => setAiPrompt(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerateRecipe(); } }}
              placeholder="Örn: brokoli, pilav, yoğurt  |  şnitzel ve pilav  |  evde yumurta var"
              className="w-full bg-transparent text-foreground placeholder:text-muted-foreground text-sm font-medium focus-visible:ring-0 outline-none resize-none h-20 p-3 border-none"
              disabled={isAiGenerating}
            />
            <p className="px-3 pb-1 text-[11px] text-muted-foreground font-medium">
              Virgülle yazdığında şef bunu malzeme listesi olarak yorumlar ve uygun tarif + alışveriş akışı üretir.
            </p>
            <div className="flex justify-between items-end px-2 pb-1">
              <Button onClick={simulateVoiceTyping} size="icon" variant="ghost" className={cn("rounded-full transition-all active:scale-90 text-muted-foreground", isListening ? 'bg-destructive/10 text-destructive animate-pulse' : 'hover:bg-primary/10 hover:text-primary')} disabled={isAiGenerating}>
                <Mic className="w-5 h-5" />
              </Button>
              <Button onClick={handleGenerateRecipe} disabled={!aiPrompt.trim() || isAiGenerating} className="px-5 py-2.5 h-auto bg-primary text-primary-foreground rounded-full font-black text-sm shadow-lg shadow-primary/30 hover:bg-primary/90 active:scale-95">
                {isAiGenerating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Üretiliyor</> : <><Wand2 className="w-4 h-4 mr-2" />Tarifi Üret</>}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 mt-3 sm:mt-4 max-w-5xl mx-auto space-y-8">

        {/* ─── Kategori Filtresi ─────────────────────────────────────── */}
        <div>
          <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2 select-none">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveRecipeCategory(cat.id)}
                className={cn(
                  'flex items-center gap-3 flex-shrink-0 px-4 py-2.5 rounded-xl transition-all duration-300 font-bold text-sm active:scale-95',
                  activeRecipeCategory === cat.id ? 'bg-primary text-primary-foreground shadow-md' : 'bg-card text-card-foreground border hover:border-primary/20 hover:bg-primary/5'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* ─── AI Üretilen Tarif (varsa) ─────────────────────────────── */}
        {(isAiGenerating || filteredGeneratedRecipes.length > 0) && (
          <div>
            <h3 className="text-xl font-black text-foreground mb-1 flex items-center gap-2 px-1">
              <Star className="w-5 h-5 text-primary fill-primary" />
              Senin Tarifin
            </h3>
            <p className="text-xs text-muted-foreground font-medium mb-4 px-1">
              Yapay zeka şefinizin size özel ürettiği tarif
            </p>
            {isAiGenerating && <ChefThinkingStatus />}
            {isAiGenerating && promptVisualProducts.length > 0 && (
              <ChefVisualPrep items={promptVisualProducts.map((p) => ({ id: p.id, name: p.name, image: p.image }))} />
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
              {isAiGenerating && (
                <>
                  <RecipeCardSkeleton />
                  <RecipeCardSkeleton />
                </>
              )}
              {filteredGeneratedRecipes.map(recipe => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          </div>
        )}

        {/* ─── Günün Tarifleri (Statik) ──────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-1 px-1">
            <h3 className="text-xl font-black text-foreground flex items-center gap-2">
              <CookingPot className="w-6 h-6 text-primary" />
              Günün Tarifleri
            </h3>
            <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground uppercase bg-secondary/50 px-2 py-1 rounded-lg">
              <Calendar className="w-3 h-3" />
              03:00'da Yenilenir
            </div>
          </div>
          <p className="text-xs text-muted-foreground font-medium mb-4 px-1">
            Herkes için seçilmiş, her kategoriden öneriler
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {filteredStaticRecipes.length > 0 ? (
              filteredStaticRecipes.map(recipe => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))
            ) : (
              <div className="text-center py-10 opacity-60 sm:col-span-2 xl:col-span-3">
                <p className="font-bold text-muted-foreground">Bu kategoriye ait tarif bulunamadı.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
