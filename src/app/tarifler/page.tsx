import type { Metadata } from 'next';
import RecipeView from "@/components/app/RecipeView";
import { STATIC_RECIPES, RECIPE_CATEGORIES } from "@/lib/data";

export const metadata: Metadata = {
  title: 'Tarifler',
  description: 'Malzeme ve yemek adına göre yayınlı tarifler arasında akıllı arama yapın.',
};

export default function TariflerPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <RecipeView staticRecipes={STATIC_RECIPES} categories={RECIPE_CATEGORIES} />
    </div>
  );
}
