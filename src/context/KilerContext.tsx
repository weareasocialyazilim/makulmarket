"use client";

import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

import type { CartItem, Product, UserProfile, Pantry, Order, Recipe, PriceMatrix, TransferState, UserAddress } from '@/lib/types';
import { INITIAL_PANTRY, STATIC_RECIPES } from '@/lib/data';
import { useToast } from "@/hooks/use-toast";
import { generateRecipeAction } from '@/app/_eski/recipes/actions';
import { usePriceCalculations } from '@/lib/hooks';
import { STATIC_PRODUCTS, STATIC_PRICE_MATRIX } from '@/lib/static-data';
import { getClientIdentityKey } from '@/lib/client-identity';
import { useCartStore } from '@/stores/cart-store';
import { useUIStore } from '@/stores/ui-store';
import { useDataStore } from '@/stores/data-store';
import { useAuthStore } from '@/stores/auth-store';
import {
  buildDisplayName,
  inferMarketCategory,
  inferNutritionFromName,
  isSuspiciousProductText,
  parseVolumeInfo,
  toNutritionKey,
} from '@/lib/product-utils';


interface KilerContextType {
  // Data State
  cart: CartItem[];
  user: User | null;
  userProfile: UserProfile | null;
  isUserLoading: boolean;
  pendingVerificationEmail: string | null;
  hasPlatformAccess: boolean;
  authLoading: false | 'email' | 'google';
  products: Product[];
  pantry: Pantry;
  favorites: string[];
  orders: Order[];
  chefScore: number;
  priceMatrix: PriceMatrix;
  flashingProducts: string[];
  generatedRecipes: Recipe[];
  addresses: UserAddress[];
  selectedAddressId: string | null;
  liveProducts: Product[];
  livePriceMatrix: PriceMatrix;
  isLiveSearching: boolean;
  lastSyncTime: string | null;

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

  signUpWithEmail: (email: string, password: string, firstName: string, lastName: string, phoneNumber: string) => void;
  signInWithEmail: (email: string, password: string) => void;
  signInWithGoogle: () => void;
  signOut: () => void;

  addAddress: (address: Omit<UserAddress, 'id'>) => void;
  deleteAddress: (id: string) => void;
  selectAddress: (id: string) => void;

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
  performLiveSearch: (query: string) => Promise<void>;
  clearLiveSearch: () => void;

  // Price Calculation
  getMinPriceData: (productId: string) => { price: number; oldPrice: number; market?: string };
  findAlternatives: (product: Product) => Product[];
}

type UnifiedLiveSearchResult = {
  id: string;
  title: string;
  market: string;
  price: number;
  brand?: string;
  volume?: string;
  unitPrice?: string;
  imageUrl?: string;
  url?: string;
  source?: 'marketfiyati' | 'scraper';
};
type LiveSearchCacheEntry = {
  expiresAt: number;
  results: UnifiedLiveSearchResult[];
};
const LIVE_SEARCH_CACHE_TTL_MS = 5 * 60 * 1000;

const KilerContext = createContext<KilerContextType | undefined>(undefined);

export const KilerProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const router = useRouter();
  const pendingVerificationStorageKey = 'makul_pending_verification_email';

  const user = useAuthStore((s) => s.user);
  const pendingVerificationEmail = useAuthStore((s) => s.pendingVerificationEmail);
  const userProfile = useAuthStore((s) => s.userProfile);
  const isProfileLoading = useAuthStore((s) => s.isProfileLoading);
  const authLoading = useAuthStore((s) => s.authLoading);
  const setUser = useAuthStore((s) => s.setUser);
  const setPendingVerificationEmail = useAuthStore((s) => s.setPendingVerificationEmail);
  const setUserProfile = useAuthStore((s) => s.setUserProfile);
  const setProfileLoading = useAuthStore((s) => s.setIsProfileLoading);
  const setAuthLoading = useAuthStore((s) => s.setAuthLoading);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const pending = localStorage.getItem(pendingVerificationStorageKey);
    if (pending) setPendingVerificationEmail(pending);
  }, []);

  // Initialize Auth state from Supabase
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        if (typeof window !== 'undefined') localStorage.removeItem(pendingVerificationStorageKey);
        setPendingVerificationEmail(null);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        if (typeof window !== 'undefined') localStorage.removeItem(pendingVerificationStorageKey);
        setPendingVerificationEmail(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Data State
  const cart = useCartStore((s) => s.cart);
  const addToCartStore = useCartStore((s) => s.addToCart);
  const updateCartQuantityStore = useCartStore((s) => s.updateCartQuantity);
  const removeFromCartStore = useCartStore((s) => s.removeFromCart);
  const resetCartStore = useCartStore((s) => s.resetCart);
  const [pantry, setPantry] = useState<Pantry>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [chefScore, setChefScore] = useState(0);
  const [flashingProducts, setFlashingProducts] = useState<string[]>([]);
  const [generatedRecipes, setGeneratedRecipes] = useState<Recipe[]>([]);

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [areAddressesLoading, setAddressesLoading] = useState(false);
  const liveProducts = useDataStore((s) => s.liveProducts);
  const livePriceMatrix = useDataStore((s) => s.livePriceMatrix);
  const discoveryPriceMatrix = useDataStore((s) => s.discoveryPriceMatrix);
  const isLiveSearching = useDataStore((s) => s.isLiveSearching);
  const setLiveProducts = useDataStore((s) => s.setLiveProducts);
  const setLivePriceMatrix = useDataStore((s) => s.setLivePriceMatrix);
  const setDiscoveryPriceMatrix = useDataStore((s) => s.setDiscoveryPriceMatrix);
  const setIsLiveSearching = useDataStore((s) => s.setIsLiveSearching);

  // Modal/Sheet State (Zustand)
  const isCartOpen = useUIStore((s) => s.isCartOpen);
  const isCompareOpen = useUIStore((s) => s.isCompareOpen);
  const selectedProduct = useUIStore((s) => s.selectedProduct);
  const selectedRecipe = useUIStore((s) => s.selectedRecipe);
  const setIsCartOpen = useUIStore((s) => s.setIsCartOpen);
  const setIsCompareOpen = useUIStore((s) => s.setIsCompareOpen);
  const setSelectedProduct = useUIStore((s) => s.setSelectedProduct);
  const setSelectedRecipe = useUIStore((s) => s.setSelectedRecipe);

  // AI State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const recipeCacheRef = useRef<Map<string, Recipe>>(new Map());

  // Checkout State
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [transferState, setTransferState] = useState<TransferState>({ status: 'idle', markets: [], breakdown: {}, clickedLinks: [], totalPrice: 0, missingItemsList: [] });
  const discoveryProducts = useDataStore((s) => s.discoveryProducts);
  const lastSyncTime = useDataStore((s) => s.lastSyncTime);
  const setDiscoveryProducts = useDataStore((s) => s.setDiscoveryProducts);
  const setLastSyncTime = useDataStore((s) => s.setLastSyncTime);
  const liveSearchAbortRef = useRef<AbortController | null>(null);
  const liveSearchCacheRef = useRef<Map<string, LiveSearchCacheEntry>>(new Map());

  const hydrateProductsWithNutritionCache = useCallback(async (baseProducts: Product[]) => {
    if (!baseProducts.length) return baseProducts;
    try {
      const keys = Array.from(new Set(baseProducts.map((p) => toNutritionKey(p.name)).filter(Boolean)));
      if (!keys.length) return baseProducts;

      const { data, error } = await supabase
        .from('nutrition_cache')
        .select('name_key, kcal, protein, carbs, fat')
        .in('name_key', keys);

      if (error || !data) return baseProducts;

      const nutritionMap = new Map<string, { kcal: number; protein: number; carbs: number; fat: number }>();
      data.forEach((row: any) => {
        if (!row?.name_key) return;
        nutritionMap.set(row.name_key, {
          kcal: Number(row.kcal) || 0,
          protein: Number(row.protein) || 0,
          carbs: Number(row.carbs) || 0,
          fat: Number(row.fat) || 0,
        });
      });

      return baseProducts.map((product) => {
        const cached = nutritionMap.get(toNutritionKey(product.name));
        return cached ? { ...product, nutrition: cached } : product;
      });
    } catch {
      return baseProducts;
    }
  }, []);

  const applyUnifiedSearchResults = useCallback(async (rawResults: UnifiedLiveSearchResult[]) => {
    const results = (rawResults || []).filter((item) => !isSuspiciousProductText(item.title || ''));
    const newLiveProducts: Product[] = [];
    const newLivePriceMatrix: PriceMatrix = {};

    const groupedByTitle: Record<string, UnifiedLiveSearchResult[]> = {};
    results.forEach((item) => {
      const titleKey = (item.title || '').toLowerCase().trim();
      if (!titleKey) return;
      if (!groupedByTitle[titleKey]) groupedByTitle[titleKey] = [];
      groupedByTitle[titleKey].push(item);
    });

    const normalizeMarketKey = (marketName: string) =>
      (marketName || '')
        .toLowerCase()
        .replaceAll('ı', 'i')
        .replaceAll('ö', 'o')
        .replaceAll('ü', 'u')
        .replaceAll('ş', 's')
        .replaceAll('ç', 'c')
        .replaceAll('ğ', 'g')
        .trim();

    Object.entries(groupedByTitle).forEach(([_, items], idx) => {
      const firstItem = items[0];
      const bestImageCandidate =
        items.find((it) => typeof it.imageUrl === 'string' && it.imageUrl.startsWith('http'))?.imageUrl
        || firstItem.imageUrl;
      const liveId = `live-${idx}-${Date.now()}`;

      const displayName = buildDisplayName(firstItem.brand, firstItem.title);
      const marketsFound = items.map((it) => it.market).join(', ');
      const parsedVolume = parseVolumeInfo(firstItem.volume);

      newLiveProducts.push({
        id: liveId,
        name: displayName,
        volume: parsedVolume.volumeLabel,
        baseAmount: parsedVolume.baseAmount,
        unitType: parsedVolume.unitType,
        category: inferMarketCategory(displayName),
        image: bestImageCandidate || 'p1',
        tag: 'Canlı Fiyat',
        tagColor: 'bg-emerald-100 text-emerald-800',
        description: `${firstItem.brand ? firstItem.brand + ' markalı bu ürün ' : ''}${marketsFound} marketlerinde bulundu. Anlık fiyat verisidir.`,
        nutrition: inferNutritionFromName(displayName)
      });

      newLivePriceMatrix[liveId] = {};
      items.forEach((item) => {
        const marketMap: Record<string, string> = {
          'getir': 'm1',
          'migros': 'm2',
          'sok': 'm3',
          'şok': 'm3',
          'a101': 'm4',
          'carrefour': 'm5',
          'carrefoursa': 'm5',
        };
        const mId = marketMap[normalizeMarketKey(item.market)] || item.market;
        newLivePriceMatrix[liveId][mId] = { price: item.price, url: item.url };
      });
    });

    const hydratedProducts = await hydrateProductsWithNutritionCache(newLiveProducts);
    setLiveProducts(hydratedProducts);
    setLivePriceMatrix(newLivePriceMatrix);
    setLastSyncTime(new Date().toISOString());
  }, [hydrateProductsWithNutritionCache]);

  const getSupabaseConfigError = (): string | null => {
    const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!rawUrl || !anonKey) {
      return 'Supabase ayarları eksik. NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY gerekli.';
    }

    try {
      const parsed = new URL(rawUrl);
      const isProjectUrl =
        parsed.protocol === 'https:' &&
        parsed.hostname.endsWith('.supabase.co') &&
        !parsed.hostname.includes('supabase.com');

      if (!isProjectUrl) {
        return 'Supabase URL yanlış. Dashboard linki değil proje URL’i kullanın: https://<project-ref>.supabase.co';
      }
    } catch {
      return 'Supabase URL geçersiz. Doğru format: https://<project-ref>.supabase.co';
    }

    return null;
  };

  // --- Live Data Integration ---
  const products = useMemo(() => liveProducts, [liveProducts]);
  const priceMatrix: PriceMatrix = useMemo(() => {
    return livePriceMatrix;
  }, [livePriceMatrix]);

  const isProductsLoading = false; // Set to isLiveSearching if preferred
  const isPricesLoading = false;

  // Initial search to populate homepage on first load
  useEffect(() => {
    const loadStaticDiscovery = () => {
      const fallbackProducts = STATIC_PRODUCTS.slice(0, 40);
      setLiveProducts(fallbackProducts);
      setLivePriceMatrix(STATIC_PRICE_MATRIX);
      setDiscoveryProducts(fallbackProducts);
      setDiscoveryPriceMatrix(STATIC_PRICE_MATRIX);
    };

    const initDiscovery = async () => {
      const newLivePriceMatrix: PriceMatrix = {};
      try {
        const { data: discoveryData, error } = await supabase
          .from('discovery_products')
          .select('*')
          .limit(40);

        if (error) throw error;

        if (discoveryData && discoveryData.length > 0) {
          const productsFromDb: Product[] = [];
          let latestSyncedAt: string | null = null;
          discoveryData.forEach(item => {
            if (isSuspiciousProductText(item.title || '')) return;
            const productName = buildDisplayName(item.brand, item.title);
            if (isSuspiciousProductText(productName)) return;
            const parsedVolume = parseVolumeInfo(item.volume);
            productsFromDb.push({
              id: item.id,
              name: productName,
              volume: parsedVolume.volumeLabel,
              baseAmount: parsedVolume.baseAmount,
              unitType: parsedVolume.unitType,
              category: inferMarketCategory(productName),
              image: item.image_url || 'p1',
              tag: null,
              tagColor: null,
              description: `${item.market} market verisidir.`,
              nutrition: inferNutritionFromName(productName)
            });

            // Populate price matrix for discovery item
            const mId = item.market.toLowerCase().startsWith('getir') ? 'm1' :
              item.market.toLowerCase().startsWith('migros') ? 'm2' :
                item.market.toLowerCase().startsWith('şok') ? 'm3' :
                  item.market.toLowerCase().startsWith('a101') ? 'm4' :
                    item.market.toLowerCase().startsWith('carrefour') ? 'm5' : item.market;

            newLivePriceMatrix[item.id] = {
              [mId]: { price: item.price, url: item.url }
            };

            if (item.synced_at && (!latestSyncedAt || new Date(item.synced_at).getTime() > new Date(latestSyncedAt).getTime())) {
              latestSyncedAt = item.synced_at;
            }
          });
          const hydratedProducts = await hydrateProductsWithNutritionCache(productsFromDb);
          setLivePriceMatrix(newLivePriceMatrix);
          setLiveProducts(hydratedProducts);
          setDiscoveryProducts(hydratedProducts);
          setDiscoveryPriceMatrix(newLivePriceMatrix);
          setLastSyncTime(latestSyncedAt || new Date().toISOString());
        } else {
          loadStaticDiscovery();
          setLastSyncTime(new Date().toISOString());
        }
      } catch (err) {
        console.error("Discovery fetch error (Supabase):", err);
        loadStaticDiscovery();
        setLastSyncTime(new Date().toISOString());
      }
    };
    initDiscovery();
  }, [hydrateProductsWithNutritionCache]);

  // One-time legal / welcome disclaimer
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const run = async () => {
      const identity = await getClientIdentityKey();
      if (cancelled) return;

      const key = `makul_disclaimer_v1::${identity}`;
      const hasSeen = localStorage.getItem(key);
      if (!hasSeen) {
        timer = setTimeout(() => {
          toast({
            title: "Hoş Geldiniz! 🛒",
            description: "Makul Market bir alışveriş asistanıdır. Fiyatlar marketlerde anlık değişebilir; amacımız size her zaman en makul yolu sunmaktır.",
            duration: 8000,
          });
          localStorage.setItem(key, 'true');
        }, 1500);
      }
    };

    run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [toast]);

  const verifyCartPrices = async () => {
    // This will perform a quick re-scrape of items in cart
    toast({
      title: "Fiyat Kontrolü",
      description: "Sepetinizdeki ürünlerin güncelliği kontrol ediliyor...",
    });
    // Implementation logic to be added later
    return true;
  };

  /* --- Firestore Data Hooks (Simülasyon için devre dışı bırakıldı) ---
  // Gelecekte canlı veriye geçmek için bu bölümü aktif edin ve üstteki "Canlı Veri Simülasyonu" bölümünü silin.
  const productsCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'products') : null, [firestore]);
  const pricesCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'prices') : null, [firestore]);

  const { data: productsData, isLoading: isProductsLoading } = useCollection<Product>(productsCollectionRef);
  const { data: pricesData, isLoading: isPricesLoading } = useCollection<any>(pricesCollectionRef);

  const products = useMemo(() => productsData || [], [productsData]);

  const priceMatrix: PriceMatrix = useMemo(() => {
    if (!pricesData) return {};
    return pricesData.reduce((acc, priceDoc) => {
        acc[priceDoc.id] = priceDoc as Omit<typeof priceDoc, 'id'>;
        return acc;
    }, {} as PriceMatrix);
  }, [pricesData]);
  */

  const { getMinPriceData } = usePriceCalculations(priceMatrix);

  const findAlternatives = useCallback((product: Product): Product[] => {
    if (!product) return [];

    const tokens = product.name.toLowerCase().split(' ').filter(t => t.length > 2);

    return products
      .filter(p => {
        if (p.id === product.id) return false;
        const sameCategory = p.category === product.category;
        const nameMatch = tokens.some(token => p.name.toLowerCase().includes(token));
        return sameCategory || nameMatch;
      })
      .map(p => ({
        p,
        score: (p.category === product.category ? 2 : 0) +
          tokens.filter(token => p.name.toLowerCase().includes(token)).length
      }))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return getMinPriceData(a.p.id).price - getMinPriceData(b.p.id).price;
      })
      .map(item => item.p)
      .slice(0, 6);
  }, [products, getMinPriceData]);



  const fetchAddresses = useCallback(async () => {
    if (!user) {
      setAddresses([]);
      return;
    }
    setAddressesLoading(true);
    try {
      const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;
      setAddresses(data as UserAddress[]);
    } catch (error) {
      console.error("Error fetching addresses (Supabase):", error);
    } finally {
      setAddressesLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  useEffect(() => {
    if (!areAddressesLoading && addresses.length > 0 && !addresses.find(a => a.id === selectedAddressId)) {
      setSelectedAddressId(addresses[0].id);
    } else if (!areAddressesLoading && addresses.length === 0) {
      setSelectedAddressId(null);
    }
  }, [addresses, areAddressesLoading, selectedAddressId]);


  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        setProfileLoading(true);
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

          if (error) throw error;
          setUserProfile(data as UserProfile);
        } catch (error) {
          console.error("Error fetching user profile (Supabase):", error);
          setUserProfile(null);
        } finally {
          setProfileLoading(false);
        }
      } else {
        setUserProfile(null);
        setProfileLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const signUpWithEmail = async (email: string, password: string, firstName: string, lastName: string, phoneNumber: string) => {
    const configError = getSupabaseConfigError();
    if (configError) {
      toast({ variant: 'destructive', title: 'Supabase Ayarı Hatalı', description: configError });
      return;
    }

    setAuthLoading('email');
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            first_name: firstName,
            last_name: lastName,
            phone_number: phoneNumber,
          }
        }
      });

      if (error) throw error;

      if (data.user) {
        if (data.session) {
          // If a session exists, we can safely create profile immediately.
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              first_name: firstName,
              last_name: lastName,
              email: email,
              phone_number: phoneNumber,
            });

          if (profileError) {
            console.error("Profile creation error:", profileError);
            toast({ variant: 'destructive', title: 'Profil oluşturulamadı', description: 'Veritabanına profiliniz kaydedilirken bir hata oluştu.' });
          } else {
            toast({ title: 'Hesap Oluşturuldu!', description: 'Makul Market\'e hoş geldiniz! Lütfen e-postanızı doğrulayın.' });
          }
        } else {
          if (typeof window !== 'undefined') {
            localStorage.setItem(pendingVerificationStorageKey, email);
          }
          setPendingVerificationEmail(email);
          toast({ title: 'Hesap Oluşturuldu!', description: 'Doğrulama e-postasını açıp hesabınızı onaylayın.' });
          router.push('/');
        }
      }

    } catch (error: any) {
      const errorMessage =
        error?.message === 'Failed to fetch'
          ? 'Sunucuya bağlanılamadı. İnternet bağlantınızı, reklam engelleyiciyi ve Supabase URL ayarlarını kontrol edin.'
          : (error?.message || 'Bir hata oluştu.');
      toast({ variant: 'destructive', title: 'Kayıt Başarısız', description: errorMessage });
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    const configError = getSupabaseConfigError();
    if (configError) {
      toast({ variant: 'destructive', title: 'Supabase Ayarı Hatalı', description: configError });
      return;
    }

    setAuthLoading('email');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      toast({ title: 'Giriş Başarılı!' });
      if (pendingCheckout && cart.length > 0) {
        setPendingCheckout(false);
        setTimeout(() => setIsCompareOpen(true), 100);
      }
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Giriş Başarısız', description: error.message || 'E-posta veya şifre hatalı.' });
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    const configError = getSupabaseConfigError();
    if (configError) {
      toast({ variant: 'destructive', title: 'Supabase Ayarı Hatalı', description: configError });
      return;
    }

    setAuthLoading('google');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (error) throw error;

      // Note: Profile creation for OAuth is usually handled via Database Triggers in Supabase 
      // or check on the first login/profile fetch.
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Giriş Başarısız', description: 'Google ile giriş yaparken bir sorun oluştu.' });
    } finally {
      setAuthLoading(false);
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      if (typeof window !== 'undefined') localStorage.removeItem(pendingVerificationStorageKey);
      setPendingVerificationEmail(null);
      resetCartStore();
      setFavorites([]);
      setOrders([]);
      setGeneratedRecipes([]);
      setUserProfile(null);
      setSelectedAddressId(null);
      toast({ title: 'Çıkış Yapıldı', description: 'Görüşmek üzere!' });
    }
  };

  const addToCart = (product: Product, quantity = 1) => {
    addToCartStore(product, quantity);
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    updateCartQuantityStore(productId, delta);
  };

  const removeFromCart = (productId: string) => {
    removeFromCartStore(productId);
  };

  const clearCart = () => {
    if (cart.length > 0 && window.confirm('Tüm sepeti silmek istediğinize emin misiniz?')) {
      resetCartStore();
    }
  };

  const toggleFavorite = (productId: string) => {
    setFavorites(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const togglePantry = (productId: string) => {
    setPantry(prev => {
      const newPantry = { ...prev };
      if (newPantry[productId]) {
        delete newPantry[productId];
      } else {
        newPantry[productId] = { date: 'Bugün (Manuel)' };
      }
      return newPantry;
    });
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
    resetCartStore();
  };

  const addGeneratedRecipe = (recipe: Recipe) => {
    setGeneratedRecipes(prev => [recipe, ...prev]);
  };

  const normalizeRecipePromptInput = (raw: string) => {
    let text = raw.trim();
    const typoMap: Array<[RegExp, string]> = [
      [/\bplav\b/gi, 'pilav'],
      [/\bpirinc\b/gi, 'pirinç'],
      [/\bsnitzel\b/gi, 'şnitzel'],
      [/\bschnitzel\b/gi, 'şnitzel'],
      [/\bsinitzel\b/gi, 'şnitzel'],
    ];
    typoMap.forEach(([pattern, replacement]) => {
      text = text.replace(pattern, replacement);
    });
    return text;
  };

  const buildRecipePromptVariants = (rawPrompt: string): string[] => {
    const normalized = normalizeRecipePromptInput(rawPrompt);
    if (!normalized) return [];

    const lowered = normalized.toLowerCase();
    const dishTerms = [
      'pilav', 'şnitzel', 'çorba', 'makarna', 'köfte', 'kebap', 'salata', 'omlet',
      'pizza', 'pasta', 'ramen', 'taco', 'risotto', 'burger', 'sushi', 'menemen'
    ];
    const matchedTerms = dishTerms.filter(term => lowered.includes(term));

    const words = lowered.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const prompts: string[] = [normalized];
    const explicitSeparators = /,| ve | with |\/|\+/.test(lowered);
    const isIngredientStyleInput = explicitSeparators || (wordCount >= 3 && matchedTerms.length <= 1);

    // Tek kelimelik veya çok genel istemlerde ikinci bir genel varyant dene.
    if (wordCount <= 1 && matchedTerms.length >= 1) {
      prompts.push(`${matchedTerms[0]} tarifi`);
    } else if (isIngredientStyleInput) {
      prompts.push(`Bu malzemelerle Türkiye mutfağına uygun, gerçekçi ve lezzetli bir tarif üret: ${normalized}`);
    } else if (matchedTerms.length >= 2) {
      prompts.push(`${matchedTerms[0]} ve ${matchedTerms[1]} ile tarif`);
    }

    return Array.from(new Set(prompts.filter(Boolean))).slice(0, 2);
  };

  const handleGenerateRecipe = async () => {
    if (!aiPrompt.trim() || isAiGenerating) return;

    setIsAiGenerating(true);
    try {
      const pantryProductIds = Object.keys(pantry);
      const productsForAI = products.map(({ nutrition, ...rest }) => rest);
      const productsJson = JSON.stringify(productsForAI);

      const promptVariants = buildRecipePromptVariants(aiPrompt);
      const newRecipes: Recipe[] = [];
      let lastError = 'Tarif üretilemedi. Lütfen tekrar deneyin.';
      const promptEntries = promptVariants
        .map((prompt) => ({ prompt: prompt.trim(), key: prompt.trim().toLowerCase() }))
        .filter((entry) => !!entry.prompt);

      promptEntries.forEach(({ key }) => {
        const cachedRecipe = recipeCacheRef.current.get(key);
        if (cachedRecipe) {
          const alreadyAdded = newRecipes.some(r => r.title.toLowerCase() === cachedRecipe.title.toLowerCase());
          if (!alreadyAdded) newRecipes.push(cachedRecipe);
        }
      });

      const promptsToFetch = promptEntries.filter(({ key }) => !recipeCacheRef.current.has(key));
      if (promptsToFetch.length > 0) {
        const results = await Promise.all(
          promptsToFetch.map(({ prompt }) =>
            generateRecipeAction({ userPrompt: prompt, pantryProductIds, productsJson })
          )
        );

        results.forEach((result, idx) => {
          if (!result.ok) {
            lastError = result.error || lastError;
            return;
          }

          const promptKey = promptsToFetch[idx].key;
          recipeCacheRef.current.set(promptKey, result.recipe);

          const alreadyAdded = newRecipes.some(r => r.title.toLowerCase() === result.recipe.title.toLowerCase());
          if (!alreadyAdded) newRecipes.push(result.recipe);
        });
      }

      if (!newRecipes.length) {
        toast({ variant: "destructive", title: 'Tarif Üretilemedi', description: lastError });
        return;
      }

      newRecipes.forEach(addGeneratedRecipe);
      setSelectedRecipe(newRecipes[0]);
      setAiPrompt('');
    } catch (error) {
      console.error(error);
      const description = error instanceof Error
        ? error.message
        : 'Yapay zeka bir hata ile karşılaştı. Lütfen tekrar deneyin.';
      toast({ variant: "destructive", title: 'Tarif Üretilemedi', description });
    } finally {
      setIsAiGenerating(false);
    }
  };

  const performLiveSearch = useCallback(async (query: string) => {
    if (!query.trim() || query.length < 2) return;
    const cacheKey = query.trim().toLocaleLowerCase('tr-TR');
    const cached = liveSearchCacheRef.current.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      await applyUnifiedSearchResults(cached.results);
      setIsLiveSearching(false);
      return;
    }

    if (liveSearchAbortRef.current) {
      liveSearchAbortRef.current.abort();
    }
    const abortController = new AbortController();
    liveSearchAbortRef.current = abortController;
    setIsLiveSearching(true);
    try {
      const response = await fetch(`/api/market-search-stream?q=${encodeURIComponent(query)}`, {
        signal: abortController.signal,
        cache: 'no-store',
        headers: { Accept: 'text/event-stream' },
      });
      if (!response.ok || !response.body) throw new Error('Stream arama başlatılamadı');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      const aggregateMap = new Map<string, UnifiedLiveSearchResult>();

      const applyAggregate = async () => {
        const values = Array.from(aggregateMap.values());
        await applyUnifiedSearchResults(values);
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let sepIndex = buffer.indexOf('\n\n');
        while (sepIndex !== -1) {
          const rawEvent = buffer.slice(0, sepIndex);
          buffer = buffer.slice(sepIndex + 2);
          const dataLine = rawEvent
            .split('\n')
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.replace(/^data:\s*/, ''))
            .join('');

          if (dataLine) {
            const event = JSON.parse(dataLine);
            if (event?.type === 'source' && Array.isArray(event.results)) {
              event.results.forEach((r: UnifiedLiveSearchResult) => {
                if (!r?.id) return;
                const existing = aggregateMap.get(r.id);
                if (!existing || Number(r.price) < Number(existing.price)) {
                  aggregateMap.set(r.id, r);
                }
              });
              await applyAggregate();
            }
          }
          sepIndex = buffer.indexOf('\n\n');
        }
      }

      // Stream fallback: hiçbir sonuç gelmediyse legacy endpoint ile dene.
      if (aggregateMap.size === 0) {
        const fallbackRes = await fetch(`/api/market-search?q=${encodeURIComponent(query)}`, {
          signal: abortController.signal,
          cache: 'no-store',
        });
        if (!fallbackRes.ok) throw new Error('Arama yapılamadı');
        const fallbackData = await fallbackRes.json();
        const fallbackResults = (fallbackData.results || []) as UnifiedLiveSearchResult[];
        liveSearchCacheRef.current.set(cacheKey, {
          results: fallbackResults,
          expiresAt: Date.now() + LIVE_SEARCH_CACHE_TTL_MS,
        });
        await applyUnifiedSearchResults(fallbackResults);
      } else {
        const finalResults = Array.from(aggregateMap.values());
        liveSearchCacheRef.current.set(cacheKey, {
          results: finalResults,
          expiresAt: Date.now() + LIVE_SEARCH_CACHE_TTL_MS,
        });
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      console.error('Live search error:', error);
      toast({ variant: 'destructive', title: 'Arama Hatası', description: 'Canlı fiyatlar alınırken bir sorun oluştu.' });
    } finally {
      if (liveSearchAbortRef.current === abortController) {
        liveSearchAbortRef.current = null;
      }
      setIsLiveSearching(false);
    }
  }, [applyUnifiedSearchResults, setIsLiveSearching, toast]);

  const clearLiveSearch = useCallback(() => {
    if (liveSearchAbortRef.current) {
      liveSearchAbortRef.current.abort();
      liveSearchAbortRef.current = null;
    }
    setIsLiveSearching(false);
    setLiveProducts(discoveryProducts);
    setLivePriceMatrix(discoveryPriceMatrix);
  }, [discoveryPriceMatrix, discoveryProducts, setIsLiveSearching, setLivePriceMatrix, setLiveProducts]);

  const simulateVoiceTyping = () => {
    setIsListening(true);
    setTimeout(() => {
      setAiPrompt("Evde yumurta, un ve süt var. Canım tatlı çekiyor ne yapabilirim?");
      setIsListening(false);
    }, 2500);
  };

  const addAddress = async (address: Omit<UserAddress, 'id'>) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Hata', description: 'Adres eklemek için giriş yapmalısınız.' });
      return;
    }
    try {
      const { error } = await supabase
        .from('addresses')
        .insert({
          user_id: user.id,
          name: address.name,
          full_address: address.full_address,
          icon: address.icon,
        });

      if (error) throw error;
      toast({ title: 'Başarılı', description: 'Adresiniz eklendi.' });
      fetchAddresses();
    } catch (error) {
      console.error("Error adding address:", error);
      toast({ variant: 'destructive', title: 'Hata', description: 'Adres eklenirken bir sorun oluştu.' });
    }
  };

  const deleteAddress = async (id: string) => {
    try {
      const { error } = await supabase
        .from('addresses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast({ title: 'Başarılı', description: 'Adresiniz silindi.' });
      fetchAddresses();
    } catch (error) {
      console.error("Error deleting address:", error);
      toast({ variant: 'destructive', title: 'Hata', description: 'Adres silinirken bir sorun oluştu.' });
    }
  };

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const openCompare = () => setIsCompareOpen(true);
  const closeCompare = () => setIsCompareOpen(false);

  useEffect(() => {
    if (cart.length === 0 && (isCompareOpen || transferState.status !== 'idle')) {
      setIsCompareOpen(false);
      setTransferState({ status: 'idle', markets: [], breakdown: {}, clickedLinks: [], totalPrice: 0, missingItemsList: [] });
    }
  }, [cart.length, isCompareOpen, transferState.status]);

  const isAppLoading = areAddressesLoading || isProfileLoading || isLiveSearching;
  const hasPlatformAccess = !!user || !!pendingVerificationEmail;

  const value: KilerContextType = {
    cart, user, userProfile, isUserLoading: isAppLoading, pendingVerificationEmail, hasPlatformAccess, authLoading,
    products, pantry, favorites, orders, chefScore, priceMatrix, flashingProducts, generatedRecipes,
    addresses,
    selectedAddressId,
    isCartOpen, isCompareOpen, selectedProduct, selectedRecipe, pendingCheckout, transferState,
    aiPrompt, isListening, isAiGenerating,
    liveProducts, livePriceMatrix, isLiveSearching,
    lastSyncTime,
    addToCart, updateCartQuantity, removeFromCart, clearCart, toggleFavorite, togglePantry,
    signUpWithEmail, signInWithEmail, signInWithGoogle, signOut,
    addAddress, deleteAddress, selectAddress,
    openCart, closeCart, openCompare, closeCompare,
    setSelectedProduct, setSelectedRecipe,
    setPendingCheckout, setTransferState, addOrder,
    setAiPrompt, simulateVoiceTyping, handleGenerateRecipe, performLiveSearch, clearLiveSearch,
    getMinPriceData,
    findAlternatives,
  };

  return <KilerContext.Provider value={value}>{children}</KilerContext.Provider>;
};

export const useKilerContext = () => {
  const context = useContext(KilerContext);
  if (context === undefined) {
    throw new Error('useKilerContext must be used within an KilerProvider');
  }
  return context;
};
