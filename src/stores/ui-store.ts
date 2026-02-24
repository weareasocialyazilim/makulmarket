import { create } from '@/lib/simple-store';
import type { Product, Recipe } from '@/lib/types';

type UIStore = {
  isCartOpen: boolean;
  isCompareOpen: boolean;
  selectedProduct: Product | null;
  selectedRecipe: Recipe | null;
  setIsCartOpen: (open: boolean) => void;
  setIsCompareOpen: (open: boolean) => void;
  setSelectedProduct: (product: Product | null) => void;
  setSelectedRecipe: (recipe: Recipe | null) => void;
};

export const useUIStore = create<UIStore>((set) => ({
  isCartOpen: false,
  isCompareOpen: false,
  selectedProduct: null,
  selectedRecipe: null,
  setIsCartOpen: (open) => set({ isCartOpen: open }),
  setIsCompareOpen: (open) => set({ isCompareOpen: open }),
  setSelectedProduct: (product) => set({ selectedProduct: product }),
  setSelectedRecipe: (recipe) => set({ selectedRecipe: recipe }),
}));
