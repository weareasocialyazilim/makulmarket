"use client";

import { useMemo, useState } from 'react';
import { Wand2, Mic, Loader2, CookingPot, Sparkles } from 'lucide-react';
import { useKilerContext } from '@/context/KilerContext';
import RecipeCard from './RecipeCard';
import type { Recipe, RecipeCategory } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface RecipeViewProps {
  staticRecipes: Recipe[];
  categories: RecipeCategory[];
}

const RecipeCardSkeleton = () => (
    <div className="bg-card rounded-[32px] shadow-sm border p-6 space-y-4 animate-pulse">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <div className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="flex justify-between items-center pt-5 border-t">
            <div className="flex -space-x-3">
                <Skeleton className="w-10 h-10 rounded-full"/>
                <Skeleton className="w-10 h-10 rounded-full"/>
                <Skeleton className="w-10 h-10 rounded-full"/>
            </div>
            <Skeleton className="h-10 w-28 rounded-xl" />
        </div>
    </div>
);


export default function RecipeView({ staticRecipes, categories }: RecipeViewProps) {
  const { generatedRecipes, aiPrompt, setAiPrompt, isListening, isAiGenerating, simulateVoiceTyping, handleGenerateRecipe } = useKilerContext();
  const [activeRecipeCategory, setActiveRecipeCategory] = useState('all');

  const allDisplayRecipes = useMemo(() => [...generatedRecipes, ...staticRecipes], [generatedRecipes, staticRecipes]);

  const filteredRecipes = useMemo(() => {
    return allDisplayRecipes.filter(r => {
      const matchesCategory = activeRecipeCategory === 'all' || r.category === activeRecipeCategory;
      return matchesCategory;
    });
  }, [activeRecipeCategory, allDisplayRecipes]);
  
  return (
    <div>
      <div className="bg-card p-6 rounded-b-[40px] shadow-sm relative overflow-hidden">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <span className="text-sm font-black uppercase tracking-wider text-primary">Yapay Zeka Şefiniz</span>
          </div>
          <h2 className="text-3xl font-black mb-2 leading-tight text-foreground">Ne Yemek İstersiniz?</h2>
          <p className="text-muted-foreground text-sm font-medium mb-6 max-w-md">
            Malzemelerinizi yazın veya söyleyin. Size özel tarif ve pazar sepeti oluşturayım.
          </p>

          <div className="relative bg-background rounded-2xl p-2 border shadow-sm">
            <Textarea
               value={aiPrompt}
               onChange={e => setAiPrompt(e.target.value)}
               onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerateRecipe(); }}}
               placeholder="Örn: Evde yumurta ve un var. Tatlı ne yapabilirim?"
               className="w-full bg-transparent text-foreground placeholder:text-muted-foreground text-sm font-medium focus-visible:ring-0 outline-none resize-none h-20 p-3 border-none"
               disabled={isAiGenerating}
            />
            <div className="flex justify-between items-end px-2 pb-1">
              <Button onClick={simulateVoiceTyping} size="icon" variant="ghost" className={cn("rounded-full transition-all active:scale-90 text-muted-foreground", isListening ? 'bg-destructive/10 text-destructive animate-pulse' : 'hover:bg-primary/10 hover:text-primary')} disabled={isAiGenerating}>
                <Mic className="w-5 h-5" />
              </Button>
              <Button onClick={handleGenerateRecipe} disabled={!aiPrompt.trim() || isAiGenerating} className="px-5 py-2.5 h-auto bg-primary text-primary-foreground rounded-full font-black text-sm shadow-lg shadow-primary/30 hover:bg-primary/90 active:scale-95">
                {isAiGenerating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Üretiliyor</> : <><Wand2 className="w-4 h-4 mr-2" /> Tarifi Üret</>}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 mt-4 max-w-5xl mx-auto space-y-8">
        <div>
          <h3 className="text-xl font-black text-foreground mb-4 px-1">Tarif Kategorileri</h3>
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
        
        <div>
          <h3 className="text-xl font-black text-foreground mb-4 flex items-center gap-2 px-1">
            <CookingPot className="w-6 h-6 text-primary" /> Şefin Seçimleri
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            {isAiGenerating && <RecipeCardSkeleton />}
            {filteredRecipes.length > 0 ? (
                filteredRecipes.map(recipe => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))
            ) : !isAiGenerating ? (
              <div className="text-center py-10 opacity-60 md:col-span-2">
                <p className="font-bold text-muted-foreground">Bu kategoriye ait tarif bulunamadı.</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
