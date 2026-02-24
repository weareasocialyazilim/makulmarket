"use client";

import Image from "next/image";
import { Timer, Users, Trophy, Sparkles, Heart } from "lucide-react";
import { useKilerContext } from "@/context/KilerContext";
import { getSafeProduct } from "@/lib/data";
import { useSupabaseRecipeLikes } from "@/hooks/useSupabaseRecipeLikes";
import { getImageUrl } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";
import type { Recipe } from "@/lib/types";
import { Button } from "@/components/ui/button";

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { setSelectedRecipe, products } = useKilerContext();
  const { likes, isLiked, isLoading: isLikeLoading, toggleLike } = useSupabaseRecipeLikes(recipe.id);
  const isAI = recipe.id.startsWith('ai-');

  return (
    <div className="bg-card rounded-2xl shadow-sm border overflow-hidden hover:shadow-lg hover:shadow-primary/5 transition-all group flex flex-col">
      <div className="relative h-32 sm:h-36 w-full overflow-hidden cursor-pointer" onClick={() => setSelectedRecipe(recipe)}>
        <Image
          src={getImageUrl(recipe.image)}
          alt={recipe.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>

        {isAI &&
          <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-[11px] font-black px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-lg">
            <Sparkles className="w-3.5 h-3.5" /> Yapay Zeka
          </div>
        }

        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); toggleLike(); }}
            disabled={isLikeLoading}
            className={cn(
              "w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-all active:scale-90 shadow-lg",
              isLiked ? "bg-rose-500 text-white" : "bg-white/20 text-white hover:bg-white/40"
            )}
          >
            <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
            {likes > 0 && <span className="absolute -bottom-1 -right-1 bg-white text-rose-500 text-[10px] font-black px-1.5 rounded-full border border-rose-100">{likes}</span>}
          </button>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
          <div className="flex gap-2">
            {recipe.prepTime && <span className="bg-white/20 backdrop-blur-md text-white text-[11px] font-black px-2.5 py-1 rounded-xl flex items-center gap-1"><Timer className="w-3.5 h-3.5" /> {recipe.prepTime}</span>}
            {recipe.baseServings && <span className="bg-white/20 backdrop-blur-md text-white text-[11px] font-black px-2.5 py-1 rounded-xl flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {recipe.baseServings} Kişilik</span>}
          </div>
          <div className="bg-accent text-accent-foreground text-[11px] font-black px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-lg">
            <Trophy className="w-3 h-3" /> +{recipe.xpReward} XP
          </div>
        </div>
      </div>

      <div className="p-2.5 sm:p-3 flex flex-col flex-1">
        <h4
          className="text-[15px] sm:text-base font-black text-foreground leading-tight mb-1 group-hover:text-primary transition-colors cursor-pointer"
          onClick={() => setSelectedRecipe(recipe)}
        >
          {recipe.title}
        </h4>
        <p className="text-[11px] text-muted-foreground font-medium mb-2.5 line-clamp-2">{recipe.description}</p>

        <div className="mt-auto pt-2.5 border-t flex items-center justify-between gap-2">
          <div className="flex -space-x-3">
            {recipe.ingredients.slice(0, 3).map((ing, i) => {
              const prod = getSafeProduct(products, ing.productId);
              return (
                <div key={i} className="w-8 h-8 rounded-full bg-white border-2 border-white shadow-sm overflow-hidden p-1">
                  <Image
                    src={getImageUrl(prod.image)}
                    width={40} height={40}
                    alt={prod.name}
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </div>
              )
            })}
            {recipe.ingredients.length > 3 && (
              <div className="w-8 h-8 rounded-full bg-secondary border-2 border-white flex items-center justify-center text-[10px] font-black text-secondary-foreground">
                +{recipe.ingredients.length - 3}
              </div>
            )}
          </div>

          <Button onClick={() => setSelectedRecipe(recipe)} className="px-2.5 py-1.5 h-auto text-[10px] sm:text-[11px] font-black rounded-xl shadow-md">
            Tarifi İncele
          </Button>
        </div>
      </div>
    </div>
  );
}
