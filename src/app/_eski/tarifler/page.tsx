import type { Metadata } from 'next';
import RecipeView from "@/components/app/RecipeView";
import { STATIC_RECIPES, RECIPE_CATEGORIES } from "@/lib/data";

export const metadata: Metadata = {
  title: 'Tarifler',
  description: 'Malzeme veya yemek adına göre tarifleri akıllı şekilde bulun. Türkçe tarif arama ve alışverişe uygun malzeme önerileri tek sayfada.',
  alternates: {
    canonical: '/tarifler',
  },
  openGraph: {
    url: 'https://www.makulmarket.com/tarifler',
    title: 'Tarifler | Makul Market',
    description: 'Malzeme veya yemek adına göre tarifleri akıllı şekilde bulun.',
    images: ['/opengraph-image'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tarifler | Makul Market',
    description: 'Malzeme veya yemek adına göre tarifleri akıllı şekilde bulun.',
    images: ['/twitter-image'],
  },
};

export default function TariflerPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <RecipeView staticRecipes={STATIC_RECIPES} categories={RECIPE_CATEGORIES} />
    </div>
  );
}
