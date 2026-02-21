"use client";

import RecipeView from "@/components/app/RecipeView";
import { STATIC_RECIPES, RECIPE_CATEGORIES } from "@/lib/data";

export default function RecipesPage() {
  return (
    <RecipeView staticRecipes={STATIC_RECIPES} categories={RECIPE_CATEGORIES} />
  );
}
