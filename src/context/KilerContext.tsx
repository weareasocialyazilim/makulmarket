"use client";

import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import type { CartItem, Product, AppUser, Pantry, Order, Recipe, PriceMatrix, TransferState, Market, MarketCategory, RecipeCategory } from '@/lib/types';
import { INITIAL_PANTRY, INITIAL_PRICE_MATRIX, STATIC_RECIPES, PRODUCTS, MARKETS } from '@/lib/data';
import { useToast } from "@/hooks/use-toast";
import { generateRecipeAction } from '@/app/recipes/actions';

type CurrentTab = 'market' | 'recipes' | 'profile';
type ProfileView = 'main' | 'orders' | 'pantry' | 'favorites';

interface KilerContextType {
  // App State
  currentTab: CurrentTab;
  profileView: ProfileView;
  setCurrentTab: (tab: CurrentTab) => void;
  setProfileView: (view: ProfileView) => void;

  // Data State
  cart: CartItem[];
  user: AppUser | null;
  pantry: Pantry;
  favorites: string[];
  orders: Order[];
  chefScore: number;
  priceMatrix: PriceMatrix;
  flashingProducts: string[];
  generatedRecipes: Recipe[];

  // Modal/Sheet State
  isCartOpen: boolean;
  isCompareOpen: boolean;
  selectedProduct: Product | null;
  selectedRecipe: Recipe | null;
  
  // AI State
  aiPrompt: string;
  isListening: boolean;
  isAiGenerating: boolean;
  
  // Checkout State
  pendingCheckout: boolean;
  transferState: TransferState;

  // Setters & Handlers
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  togglePantry: (productId: string) => void;
  login: () => void;
  logout: () => void;
  
  openCart: () => void;
  closeCart: () => void;
  openCompare: () => void;
  closeCompare: () => void;
  
  setSelectedProduct: (product: Product | null) => void;
  setSelectedRecipe: (recipe: Recipe | null) => void;
  
  setPendingCheckout: (pending: boolean) => void;
  setTransferState: React.Dispatch<React.SetStateAction<TransferState>>;
  addOrder: (order: Order) => void;
  
  // AI Handlers
  setAiPrompt: (prompt: string) => void;
  simulateVoiceTyping: () => void;
  handleGenerateRecipe: () => void;
}

const KilerContext = createContext<KilerContextType | undefined>(undefined);

export const KilerProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();

  // App State
  const [currentTab, setCurrentTab] = useState<CurrentTab>('market');
  const [profileView, setProfileView] = useState<ProfileView>('main');

  // Data State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<AppUser | null>(null);
  const [pantry, setPantry] = useState<Pantry>(INITIAL_PANTRY);
  const [favorites, setFavorites] = useState<string[]>(['p1', 'p10']);
  const [orders, setOrders] = useState<Order[]>([]);
  const [chefScore, setChefScore] = useState(150);
  const [priceMatrix, setPriceMatrix] = useState<PriceMatrix>(INITIAL_PRICE_MATRIX);
  const [flashingProducts, setFlashingProducts] = useState<string[]>([]);
  const [generatedRecipes, setGeneratedRecipes] = useState<Recipe[]>([]);

  // Modal/Sheet State
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  // AI State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  
  // Checkout State
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [transferState, setTransferState] = useState<TransferState>({ status: 'idle', markets: [], clickedLinks: [], totalPrice: 0, missingItemsList: [] });

  const showToast = useCallback((title: string, description: string, variant: 'default' | 'destructive' = 'default') => {
    toast({ title, description, variant });
  }, [toast]);
  
  const addToCart = (product: Product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...prev, { product, quantity }];
    });
    showToast('Sepete Eklendi', `${product.name} sepetinize eklendi.`);
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        return { ...item, quantity: Math.max(0, item.quantity + delta) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
    showToast('Ürün Kaldırıldı', 'Ürün sepetinizden kaldırıldı.');
  };

  const clearCart = () => {
    if (window.confirm('Tüm sepeti silmek istediğinize emin misiniz?')) {
      setCart([]);
      showToast('Sepet Temizlendi', 'Sepetinizdeki tüm ürünler kaldırıldı.');
    }
  };

  const toggleFavorite = (productId: string) => {
    setFavorites(prev => {
      if (prev.includes(productId)) {
        showToast('Favorilerden Çıkarıldı', 'Ürün favoriler listenizden kaldırıldı.');
        return prev.filter(id => id !== productId);
      } else {
        showToast('Favorilere Eklendi', 'Ürün favoriler listenize eklendi.');
        return [...prev, productId];
      }
    });
  };

  const togglePantry = (productId: string) => {
    setPantry(prev => {
      const newPantry = { ...prev };
      if (newPantry[productId]) {
        delete newPantry[productId];
        showToast('Kilerden Kaldırıldı', 'Ürün kilerinizden kaldırıldı.');
      } else {
        newPantry[productId] = { date: 'Bugün (Manuel)' };
        showToast('Kilere Eklendi', 'Ürün kilerinize başarıyla eklendi.');
      }
      return newPantry;
    });
  };
  
  const login = () => {
    setUser({ name: 'Berkcan Kaya', email: 'berkcan@startup.com' });
    showToast('Giriş Başarılı!', 'Sisteme başarıyla giriş yaptınız.');
    if (pendingCheckout && cart.length > 0) {
      setPendingCheckout(false);
      setCurrentTab('market');
      setIsCompareOpen(true);
    }
  };

  const logout = () => {
    setUser(null);
    showToast('Çıkış Yapıldı', 'Görüşmek üzere!');
  };

  const addOrder = (order: Order) => {
    setOrders(prev => [order, ...prev]);
    setPantry(prev => {
      const newPantry = { ...prev };
      order.items.forEach(item => {
        newPantry[item.product.id] = { date: 'Bugün (Alışveriş)' };
      });
      return newPantry;
    });
    setChefScore(prev => prev + 50); // XP for completing order
    setCart([]);
  };

  const addGeneratedRecipe = (recipe: Recipe) => {
    setGeneratedRecipes(prev => [recipe, ...prev]);
  };
  
  const handleGenerateRecipe = async () => {
    if (!aiPrompt.trim() || isAiGenerating) return;

    setIsAiGenerating(true);
    try {
      const pantryProductIds = Object.keys(pantry);
      const newRecipe = await generateRecipeAction({ userPrompt: aiPrompt, pantryProductIds });
      addGeneratedRecipe(newRecipe);
      setSelectedRecipe(newRecipe);
      setAiPrompt('');
    } catch (error) {
      console.error(error);
      showToast('Tarif Üretilemedi', 'Yapay zeka bir hata ile karşılaştı. Lütfen tekrar deneyin.', 'destructive');
    } finally {
      setIsAiGenerating(false);
    }
  };
  
  const simulateVoiceTyping = () => {
    setIsListening(true);
    setTimeout(() => {
      setAiPrompt("Evde yumurta, un ve süt var. Canım tatlı çekiyor ne yapabilirim?");
      setIsListening(false);
    }, 2500);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const openCompare = () => setIsCompareOpen(true);
  const closeCompare = () => setIsCompareOpen(false);

  useEffect(() => {
    if (cart.length === 0 && (isCompareOpen || transferState.status !== 'idle')) {
      setIsCompareOpen(false);
      setTransferState({ status: 'idle', markets: [], clickedLinks: [], totalPrice: 0, missingItemsList: [] });
    }
  }, [cart.length, isCompareOpen, transferState.status]);

  const value = {
    currentTab, profileView, setCurrentTab, setProfileView,
    cart, user, pantry, favorites, orders, chefScore, priceMatrix, flashingProducts, generatedRecipes,
    isCartOpen, isCompareOpen, selectedProduct, selectedRecipe, pendingCheckout, transferState,
    aiPrompt, isListening, isAiGenerating,
    addToCart, updateCartQuantity, removeFromCart, clearCart, toggleFavorite, togglePantry, login, logout,
    openCart, closeCart, openCompare, closeCompare,
    setSelectedProduct, setSelectedRecipe,
    setPendingCheckout, setTransferState, addOrder,
    setAiPrompt, simulateVoiceTyping, handleGenerateRecipe
  };

  return <KilerContext.Provider value={value}>{children}</KilerContext.Provider>;
};

export const useKiler = () => {
  const context = useContext(KilerContext);
  if (context === undefined) {
    throw new Error('useKiler must be used within a KilerProvider');
  }
  return context;
};
