import type { User } from '@supabase/supabase-js';

export type Market = {
  id: string;
  name: string;
  color: string;
  textColor: string;
  deliveryFee: number;
  minOrder: number;
  logo: string;
  url: string;
};

export type MarketCategory = {
  id: string;
  name: string;
  icon: string;
};

export type RecipeCategory = {
  id: string;
  name: string;
};

export type Product = {
  id: string;
  name: string;
  volume: string;
  baseAmount: number;
  unitType: 'L' | 'kg' | 'adet';
  category: string;
  image: string;
  tag: string | null;
  tagColor: string | null;
  description: string;
  nutrition: {
    kcal: number;
    protein: number;
    carbs: number;
    fat: number;
  } | null;
};

export type RecipeIngredient = {
  productId: string;
  reqAmount: number;
  reqUnit: string;
  note: string;
  substitutes?: string[];
};

export type Recipe = {
  id: string;
  title: string;
  prepTime: string;
  cookTime: string;
  baseServings: number;
  difficulty: string;
  category: string;
  xpReward: number;
  isPremium: boolean;
  image: string;
  description: string;
  ingredients: RecipeIngredient[];
  steps: string[];
};

export type PriceMatrix = Record<string, Record<string, { price: number; oldPrice?: number; url?: string }>>;

export type CartItem = {
  product: Product;
  quantity: number;
};

export type UserProfile = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
};

export type Pantry = Record<string, { date: string }>;

export type Order = {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  markets: string[];
};

export type ComparisonResult = Market & {
  productsTotal: number;
  grandTotal: number;
  missingItems: number;
  missingItemsList: Product[];
  canDeliver: boolean;
};

export type SmartSplit = {
  grandTotal: number;
  savedAmount: number;
  markets: Market[];
  breakdown: Record<string, CartItem[]>;
};

export type TransferState = {
  status: 'idle' | 'transferring' | 'success';
  markets: Market[];
  breakdown?: Record<string, CartItem[]>;
  clickedLinks: string[];
  totalPrice: number;
  missingItemsList: Product[];
};

export type UserAddress = {
  id: string;
  name: string;
  full_address: string;
  icon: 'Home' | 'Briefcase' | 'MapPin';
};
