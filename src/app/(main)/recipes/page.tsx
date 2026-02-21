"use client";

import RecipeView from "@/components/app/RecipeView";
import { STATIC_RECIPES, RECIPE_CATEGORIES } from "@/lib/data";

export default function RecipesPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <RecipeView 
        staticRecipes={STATIC_RECIPES}
        categories={RECIPE_CATEGORIES}
      />
    </div>
  );
}
