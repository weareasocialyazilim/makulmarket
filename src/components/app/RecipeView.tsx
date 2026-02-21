"use client";

import { useState, useMemo, useTransition } from 'react';
import { Bot, Wand2, Mic, Loader2, CookingPot, ChefHat } from 'lucide-react';
import { useKiler } from '@/context/KilerContext';
import { generateRecipeAction } from '@/app/recipes/actions';
import RecipeCard from './RecipeCard';
import type { Recipe, RecipeCategory } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

interface RecipeViewProps {
  staticRecipes: Recipe[];
  categories: RecipeCategory[];
}

export default function RecipeView({ staticRecipes, categories }: RecipeViewProps) {
  const { generatedRecipes, addGeneratedRecipe, setSelectedRecipe, pantry } = useKiler();
  const [isPending, startTransition] = useTransition();
  
  const [aiPrompt, setAiPrompt] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [aiLoadingMessage, setAiLoadingMessage] = useState('Kiler taranıyor...');
  
  const [activeRecipeCategory, setActiveRecipeCategory] = useState('all');

  const allDisplayRecipes = useMemo(() => [...generatedRecipes, ...staticRecipes], [generatedRecipes, staticRecipes]);

  const filteredRecipes = useMemo(() => {
    return allDisplayRecipes.filter(r => {
      const matchesCategory = activeRecipeCategory === 'all' || r.category === activeRecipeCategory;
      return matchesCategory;
    });
  }, [activeRecipeCategory, allDisplayRecipes]);
  
  const handleGenerateRecipe = () => {
    if (!aiPrompt.trim() || isPending) return;

    startTransition(async () => {
      try {
        const pantryProductIds = Object.keys(pantry);
        const newRecipe = await generateRecipeAction({ userPrompt: aiPrompt, pantryProductIds });
        addGeneratedRecipe(newRecipe);
        setSelectedRecipe(newRecipe);
        setAiPrompt('');
      } catch (error) {
        console.error(error);
        // show toast with error
      }
    });
  };
  
  const simulateVoiceTyping = () => {
    setIsListening(true);
    setTimeout(() => {
      setAiPrompt("Evde yumurta, un ve süt var. Canım tatlı çekiyor ne yapabilirim?");
      setIsListening(false);
    }, 2500);
  };
  
  return (
    <>
      <div className="bg-gradient-to-br from-primary via-indigo-800 to-slate-900 text-white p-6 pt-10 pb-16 rounded-b-[40px] shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -top-10 opacity-10 pointer-events-none"><ChefHat className="w-64 h-64" /></div>
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <Bot className="w-6 h-6 text-accent" />
            <span className="text-xs font-black uppercase tracking-widest text-accent">Yapay Zeka Şefiniz</span>
          </div>
          <h2 className="text-3xl font-black mb-2 leading-tight">Evde Ne Var?<br/>Ne Yemek İstersiniz?</h2>
          <p className="text-primary-foreground/70 text-sm font-medium mb-6 max-w-md">
            Malzemelerinizi yazın veya söyleyin. Size özel tarif ve pazar sepeti oluşturayım.
          </p>

          <div className="relative bg-white/10 backdrop-blur-md rounded-[24px] p-2 border border-white/20 shadow-inner">
            <Textarea
               value={aiPrompt}
               onChange={e => setAiPrompt(e.target.value)}
               onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerateRecipe(); }}}
               placeholder="Örn: Evde yumurta ve un var. Tatlı ne yapabilirim?"
               className="w-full bg-transparent text-white placeholder:text-white/50 text-sm font-medium focus-visible:ring-0 outline-none resize-none h-20 p-3 border-none"
            />
            <div className="flex justify-between items-end px-2 pb-1">
              <Button onClick={simulateVoiceTyping} size="icon" className={cn("rounded-full transition-all active:scale-90", isListening ? 'bg-destructive text-white animate-pulse' : 'bg-white/10 text-white hover:bg-white/20')}>
                <Mic className="w-5 h-5" />
              </Button>
              <Button onClick={handleGenerateRecipe} disabled={!aiPrompt.trim() || isPending} className="px-6 py-3 h-auto bg-accent text-accent-foreground rounded-full font-black text-sm shadow-lg shadow-accent/30 hover:bg-amber-500 active:scale-95">
                {isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Üretiliyor</> : <><Wand2 className="w-4 h-4 mr-2" /> Tarifi Üret</>}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 mt-4 max-w-5xl mx-auto space-y-8">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-black text-foreground">Kategoriler</h3>
          </div>
          <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2 select-none">
            {categories.map(cat => (
              <Button
                key={cat.id}
                onClick={() => setActiveRecipeCategory(cat.id)}
                variant={activeRecipeCategory === cat.id ? 'default' : 'secondary'}
                className="px-5 py-3 h-auto rounded-2xl font-black text-sm flex-shrink-0 transition-all active:scale-95 shadow-sm"
              >
                {cat.name}
              </Button>
            ))}
          </div>
        </div>
        
        <div>
          <h3 className="text-xl font-black text-foreground mb-4 flex items-center gap-2">
            <CookingPot className="w-6 h-6 text-primary" /> Şefin Seçimleri
          </h3>
          {filteredRecipes.length === 0 && !isPending ? (
            <div className="text-center py-10 opacity-60">
              <p className="font-bold text-muted-foreground">Bu kategoriye ait tarif bulunamadı.</p>
            </div>
          ) : (
            <div className={cn("grid md:grid-cols-2 gap-6", isPending && 'opacity-30 pointer-events-none')}>
              {filteredRecipes.map(recipe => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
