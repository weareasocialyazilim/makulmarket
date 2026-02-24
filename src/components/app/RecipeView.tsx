"use client";

import { useMemo, useState } from 'react';
import { CookingPot, Search, Calendar } from 'lucide-react';
import { useKilerContext } from '@/context/KilerContext';
import RecipeCard from './RecipeCard';
import { getDailyRecipes, getSafeProduct } from '@/lib/data';
import type { Recipe, RecipeCategory } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

interface RecipeViewProps {
  staticRecipes: Recipe[];
  categories: RecipeCategory[];
}

function slug(v: string) {
  return v
    .toLowerCase()
    .replaceAll('ı', 'i')
    .replaceAll('ö', 'o')
    .replaceAll('ü', 'u')
    .replaceAll('ş', 's')
    .replaceAll('ç', 'c')
    .replaceAll('ğ', 'g');
}

function getEditDistance(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = Array.from({ length: rows }, () => Array<number>(cols).fill(0));
  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[a.length][b.length];
}

function scoreToken(token: string, haystackWords: string[]) {
  let best = 0;
  for (const word of haystackWords) {
    if (word === token) return 4;
    if (word.startsWith(token) || token.startsWith(word)) best = Math.max(best, 3);
    else if (word.includes(token) || token.includes(word)) best = Math.max(best, 2);
    else if (token.length >= 4 && word.length >= 4 && getEditDistance(token, word) <= 1) best = Math.max(best, 1);
  }
  return best;
}

export default function RecipeView({ staticRecipes, categories }: RecipeViewProps) {
  const { products } = useKilerContext();
  const [activeRecipeCategory, setActiveRecipeCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const dailyRecipes = useMemo(() => getDailyRecipes(staticRecipes), [staticRecipes]);

  const filteredRecipes = useMemo(() => {
    const categoryFiltered = dailyRecipes.filter(
      (r) => activeRecipeCategory === 'all' || r.category === activeRecipeCategory
    );

    const q = searchQuery.trim();
    if (!q) return categoryFiltered;

    const tokens = slug(q).split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
    if (!tokens.length) return categoryFiltered;

    const scored = categoryFiltered
      .map((recipe) => {
        const ingredientNames = recipe.ingredients
          .map((ing) => getSafeProduct(products, ing.productId).name)
          .join(' ');
        const haystack = slug(`${recipe.title} ${recipe.description} ${ingredientNames}`);
        const haystackWords = Array.from(new Set(haystack.split(/[^a-z0-9]+/).filter(Boolean)));
        const score = tokens.reduce((sum, t) => sum + scoreToken(t, haystackWords), 0);
        return { recipe, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored.map((x) => x.recipe);
  }, [dailyRecipes, activeRecipeCategory, searchQuery, products]);

  return (
    <div>
      <div className="bg-card p-4 sm:p-5 rounded-b-[28px] sm:rounded-b-[32px] shadow-sm relative overflow-hidden">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tarif veya malzeme ara (örn: arpa şehriye, brokoli, tavuk...)"
              className="h-12 rounded-xl pl-11 pr-24 text-sm"
            />
            <Search className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2" />
            {searchQuery.trim() && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-black text-primary bg-primary/10 px-2 py-1 rounded-lg">
                {filteredRecipes.length} sonuç
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 mt-3 sm:mt-4 max-w-5xl mx-auto space-y-8">
        <div>
          <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2 select-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveRecipeCategory(cat.id)}
                className={cn(
                  'flex items-center gap-3 flex-shrink-0 px-4 py-2.5 rounded-xl transition-all duration-300 font-bold text-sm active:scale-95',
                  activeRecipeCategory === cat.id
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'bg-card text-card-foreground border hover:border-primary/20 hover:bg-primary/5'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1 px-1">
            <h3 className="text-xl font-black text-foreground flex items-center gap-2">
              <CookingPot className="w-6 h-6 text-primary" />
              Tarifler
            </h3>
            <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground uppercase bg-secondary/50 px-2 py-1 rounded-lg">
              <Calendar className="w-3 h-3" />
              03:00'da Yenilenir
            </div>
          </div>
          <p className="text-xs text-muted-foreground font-medium mb-4 px-1">
            {searchQuery.trim() ? `Arama sonucu: ${filteredRecipes.length} tarif` : `Toplam ${filteredRecipes.length} tarif`}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {filteredRecipes.length > 0 ? (
              filteredRecipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)
            ) : (
              <div className="text-center py-10 opacity-70 sm:col-span-2 xl:col-span-3">
                <p className="font-bold text-muted-foreground">
                  Aramanıza uygun tarif bulunamadı. Farklı malzeme veya yemek adı deneyin.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
