"use client";

import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  User
} from 'firebase/auth';
import { doc, setDoc, getDoc, collection, addDoc, deleteDoc, getDocs, query, limit, orderBy } from 'firebase/firestore';

import type { CartItem, Product, UserProfile, Pantry, Order, Recipe, PriceMatrix, TransferState, UserAddress } from '@/lib/types';
import { INITIAL_PANTRY, STATIC_RECIPES } from '@/lib/data';
import { useToast } from "@/hooks/use-toast";
import { generateRecipeAction } from '@/app/recipes/actions';
import { usePriceCalculations } from '@/lib/hooks';
import { useAuth, useFirestore, useUser, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { STATIC_PRODUCTS, STATIC_PRICE_MATRIX } from '@/lib/static-data';


interface KilerContextType {
  // Data State
  cart: CartItem[];
  user: User | null;
  userProfile: UserProfile | null;
  isUserLoading: boolean;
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
  getMinPriceData: (productId: string) => { price: number; oldPrice: number };
  findAlternatives: (product: Product) => Product[];
}

const KilerContext = createContext<KilerContextType | undefined>(undefined);

export const KilerProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const router = useRouter();

  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading: isAuthLoading } = useUser();

  // Data State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setProfileLoading] = useState<boolean>(true);
  const [authLoading, setAuthLoading] = useState<false | 'email' | 'google'>(false);
  const [pantry, setPantry] = useState<Pantry>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [chefScore, setChefScore] = useState(0);
  const [flashingProducts, setFlashingProducts] = useState<string[]>([]);
  const [generatedRecipes, setGeneratedRecipes] = useState<Recipe[]>([]);

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [liveProducts, setLiveProducts] = useState<Product[]>([]);
  const [livePriceMatrix, setLivePriceMatrix] = useState<PriceMatrix>({});
  const [isLiveSearching, setIsLiveSearching] = useState(false);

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
  const [transferState, setTransferState] = useState<TransferState>({ status: 'idle', markets: [], breakdown: {}, clickedLinks: [], totalPrice: 0, missingItemsList: [] });
  const [discoveryProducts, setDiscoveryProducts] = useState<Product[]>([]);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  // --- Live Data Integration ---
  const products = useMemo(() => liveProducts, [liveProducts]);
  const priceMatrix: PriceMatrix = useMemo(() => {
    return livePriceMatrix;
  }, [livePriceMatrix]);

  const isProductsLoading = false; // Set to isLiveSearching if preferred
  const isPricesLoading = false;

  // Initial search to populate homepage on first load
  useEffect(() => {
    const initDiscovery = async () => {
      if (!firestore) return;

      const newLivePriceMatrix: PriceMatrix = {};
      try {
        const discoveryColl = collection(firestore, 'discovery_products');
        const q = query(discoveryColl, limit(40));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          const productsFromDb: Product[] = [];
          snapshot.forEach(doc => {
            const data = doc.data();
            productsFromDb.push({
              id: doc.id,
              name: data.brand ? `${data.brand} ${data.title}` : data.title,
              volume: data.volume || "",
              baseAmount: 1,
              unitType: (data.volume?.toLowerCase().includes('kg') || data.volume?.toLowerCase().includes(' l')) ? 'kg' : 'adet',
              category: 'Popüler Ürünler',
              image: data.imageUrl || 'p1',
              tag: 'Güncel Fiyat',
              tagColor: 'bg-blue-50 text-blue-700 border-blue-200 shadow-sm',
              description: `${data.market} market verisidir. Son güncelleme: ${data.syncedAt ? new Date(data.syncedAt).toLocaleDateString('tr-TR') : 'Bugün'}`,
              nutrition: null
            });

            // Populate price matrix for discovery item
            const mId = data.market.toLowerCase().startsWith('getir') ? 'm1' :
              data.market.toLowerCase().startsWith('migros') ? 'm2' :
                data.market.toLowerCase().startsWith('şok') ? 'm3' :
                  data.market.toLowerCase().startsWith('a101') ? 'm4' :
                    data.market.toLowerCase().startsWith('carrefour') ? 'm5' : data.market;

            newLivePriceMatrix[doc.id] = {
              [mId]: { price: data.price, url: data.url }
            };
          });
          setLivePriceMatrix(newLivePriceMatrix);
          setLiveProducts(productsFromDb);
          setDiscoveryProducts(productsFromDb);
        } else {
          // Fallback to a live search for common items if cache is empty
          performLiveSearch('Süt');
        }
      } catch (err) {
        console.error("Discovery fetch error:", err);
        performLiveSearch('Süt');
      }
    };
    initDiscovery();
  }, [firestore]);

  // One-time legal / welcome disclaimer
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hasSeen = localStorage.getItem('makul_disclaimer_v1');
      if (!hasSeen) {
        setTimeout(() => {
          toast({
            title: "Hoş Geldiniz! 🛒",
            description: "Makul Market bir alışveriş asistanıdır. Fiyatlar marketlerde anlık değişebilir; amacımız size her zaman en makul yolu sunmaktır.",
            duration: 8000,
          });
          localStorage.setItem('makul_disclaimer_v1', 'true');
        }, 1500);
      }
    }
  }, []);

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

  const addressesCollectionRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'addresses');
  }, [firestore, user]);

  const { data: addressesData, isLoading: areAddressesLoading } = useCollection<UserAddress>(addressesCollectionRef);

  const addresses = useMemo(() => addressesData || [], [addressesData]);

  useEffect(() => {
    if (!areAddressesLoading && addresses.length > 0 && !addresses.find(a => a.id === selectedAddressId)) {
      setSelectedAddressId(addresses[0].id);
    } else if (!areAddressesLoading && addresses.length === 0) {
      setSelectedAddressId(null);
    }
  }, [addresses, areAddressesLoading, selectedAddressId]);


  useEffect(() => {
    const isLoading = isAuthLoading || areAddressesLoading;
    if (isLoading) {
      setProfileLoading(true);
      return;
    }
    if (user && firestore) {
      setProfileLoading(true);
      const userDocRef = doc(firestore, 'users', user.uid);
      getDoc(userDocRef).then(docSnap => {
        if (docSnap.exists()) {
          setUserProfile(docSnap.data() as UserProfile);
        } else {
          console.warn("User authenticated, but no profile document found.");
          setUserProfile(null);
        }
      }).catch(error => {
        console.error("Error fetching user profile:", error);
        toast({ variant: 'destructive', title: 'Profil Yüklenemedi', description: 'Kullanıcı bilgilerinizi alırken bir sorun oluştu.' });
        setUserProfile(null);
      }).finally(() => {
        setProfileLoading(false);
      });
    } else {
      setUserProfile(null);
      setProfileLoading(false);
    }
  }, [user, firestore, isAuthLoading, toast, areAddressesLoading]);

  const signUpWithEmail = async (email: string, password: string, firstName: string, lastName: string, phoneNumber: string) => {
    if (!auth || !firestore) return;
    setAuthLoading('email');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const newUser = userCredential.user;
      const userProfileData: UserProfile = {
        uid: newUser.uid,
        firstName,
        lastName,
        email: newUser.email!,
        phoneNumber,
      };

      const userDocRef = doc(firestore, 'users', newUser.uid);
      setDoc(userDocRef, userProfileData)
        .then(() => {
          setUserProfile(userProfileData);
          toast({ title: 'Hesap Oluşturuldu!', description: 'Makul Market\'e hoş geldiniz!' });
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'create',
            requestResourceData: userProfileData,
          });
          errorEmitter.emit('permission-error', permissionError);
          toast({ variant: 'destructive', title: 'Profil oluşturulamadı', description: 'Veritabanına profiliniz kaydedilirken bir hata oluştu.' });
        });

    } catch (error: any) {
      const errorCode = error.code;
      let message = 'Bir hata oluştu.';
      if (errorCode === 'auth/email-already-in-use') {
        message = 'Bu e-posta adresi zaten kullanımda.';
      } else if (errorCode === 'auth/weak-password') {
        message = 'Şifre çok zayıf. Lütfen daha güçlü bir şifre seçin.';
      }
      toast({ variant: 'destructive', title: 'Kayıt Başarısız', description: message });
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    if (!auth) return;
    setAuthLoading('email');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ title: 'Giriş Başarılı!' });
      if (pendingCheckout && cart.length > 0) {
        setPendingCheckout(false);
        setTimeout(() => setIsCompareOpen(true), 100);
      }
    } catch (error: any) {
      const message = 'E-posta veya şifre hatalı. Lütfen tekrar deneyin.';
      toast({ variant: 'destructive', title: 'Giriş Başarısız', description: message });
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    if (!auth || !firestore) return;
    setAuthLoading('google');
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(firestore, 'users', user.uid);
      const docSnap = await getDoc(userDocRef);

      if (!docSnap.exists()) {
        const [firstName, ...lastNameParts] = user.displayName?.split(' ') || ["", ""];
        const lastName = lastNameParts.join(' ');
        const userProfileData: UserProfile = {
          uid: user.uid,
          firstName: firstName || 'Kullanıcı',
          lastName: lastName || '',
          email: user.email!,
          phoneNumber: user.phoneNumber || '',
        };
        setDoc(userDocRef, userProfileData)
          .then(() => {
            setUserProfile(userProfileData);
          })
          .catch(() => {
            const permissionError = new FirestorePermissionError({
              path: userDocRef.path,
              operation: 'create',
              requestResourceData: userProfileData,
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({ variant: 'destructive', title: 'Profil oluşturulamadı', description: 'Google profiliniz kaydedilirken bir hata oluştu.' });
          });
      }
      toast({ title: 'Giriş Başarılı!', description: `Hoş geldiniz, ${user.displayName}!` });
      if (pendingCheckout && cart.length > 0) {
        setPendingCheckout(false);
        setTimeout(() => setIsCompareOpen(true), 100);
      }
    } catch (error: any) {
      console.error(error);
      const message = 'Google ile giriş yaparken bir sorun oluştu.';
      toast({ variant: 'destructive', title: 'Giriş Başarısız', description: message });
    } finally {
      setAuthLoading(false);
    }
  };

  const signOut = () => {
    if (!auth) return;
    firebaseSignOut(auth).then(() => {
      setCart([]);
      setFavorites([]);
      setOrders([]);
      setGeneratedRecipes([]);
      setUserProfile(null);
      setSelectedAddressId(null);
      toast({ title: 'Çıkış Yapıldı', description: 'Görüşmek üzere!' });
    });
  };

  const addToCart = (product: Product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...prev, { product, quantity }];
    });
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
  };

  const clearCart = () => {
    if (cart.length > 0 && window.confirm('Tüm sepeti silmek istediğinize emin misiniz?')) {
      setCart([]);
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
      const productsForAI = products.map(({ nutrition, ...rest }) => rest);
      const productsJson = JSON.stringify(productsForAI);

      const newRecipe = await generateRecipeAction({ userPrompt: aiPrompt, pantryProductIds, productsJson });
      addGeneratedRecipe(newRecipe);
      setSelectedRecipe(newRecipe);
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

  const performLiveSearch = async (query: string) => {
    if (!query.trim() || query.length < 2) return;
    setIsLiveSearching(true);
    try {
      const response = await fetch(`/api/market-search?q=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error('Arama yapılamadı');

      const data = await response.json();
      const results = data.results || [];

      // Map unified results to our Product and PriceMatrix format
      const newLiveProducts: Product[] = [];
      const newLivePriceMatrix: PriceMatrix = {};

      // We group results by Title to create "Unified Live Products"
      // In a real production app, we would use a more robust fuzzy matching for grouping.
      const groupedByTitle: Record<string, any[]> = {};
      results.forEach((item: any) => {
        const titleKey = item.title.toLowerCase().trim();
        if (!groupedByTitle[titleKey]) groupedByTitle[titleKey] = [];
        groupedByTitle[titleKey].push(item);
      });

      Object.entries(groupedByTitle).forEach(([title, items], idx) => {
        const firstItem = items[0];
        const liveId = `live-${idx}-${Date.now()}`;

        // Construct a richer name and description
        const displayName = firstItem.brand ? `${firstItem.brand} ${firstItem.title}` : firstItem.title;
        const marketsFound = items.map(it => it.market).join(', ');

        newLiveProducts.push({
          id: liveId,
          name: displayName,
          volume: firstItem.volume || "",
          baseAmount: 1,
          unitType: (firstItem.volume?.toLowerCase().includes('kg') || firstItem.volume?.toLowerCase().includes(' l')) ? 'kg' : 'adet',
          category: 'Arama Sonuçları',
          image: firstItem.imageUrl || 'p1',
          tag: 'Canlı Fiyat',
          tagColor: 'bg-emerald-100 text-emerald-800',
          description: `${firstItem.brand ? firstItem.brand + ' markalı bu ürün ' : ''}${marketsFound} marketlerinde bulundu. Anlık fiyat verisidir.`,
          nutrition: null
        });

        newLivePriceMatrix[liveId] = {};
        items.forEach(item => {
          // Map market names to our internal IDs (m1-m5)
          const marketMap: Record<string, string> = {
            'getir': 'm1', 'migros': 'm2', 'şok': 'm3', 'a101': 'm4', 'carrefour': 'm5'
          };
          const mId = marketMap[item.market.toLowerCase()] || item.market;
          newLivePriceMatrix[liveId][mId] = { price: item.price, url: item.url };
        });
      });

      setLiveProducts(newLiveProducts);
      setLivePriceMatrix(newLivePriceMatrix);
    } catch (error) {
      console.error('Live search error:', error);
      toast({ variant: 'destructive', title: 'Arama Hatası', description: 'Canlı fiyatlar alınırken bir sorun oluştu.' });
    } finally {
      setIsLiveSearching(false);
    }
  };

  const clearLiveSearch = () => {
    setLiveProducts([]);
    setLivePriceMatrix({});
  };

  const simulateVoiceTyping = () => {
    setIsListening(true);
    setTimeout(() => {
      setAiPrompt("Evde yumurta, un ve süt var. Canım tatlı çekiyor ne yapabilirim?");
      setIsListening(false);
    }, 2500);
  };

  const addAddress = (address: Omit<UserAddress, 'id'>) => {
    if (!addressesCollectionRef) {
      toast({ variant: 'destructive', title: 'Hata', description: 'Adres eklemek için giriş yapmalısınız.' });
      return;
    }
    addDoc(addressesCollectionRef, address)
      .then(() => {
        toast({ title: 'Başarılı', description: 'Adresiniz eklendi.' });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: addressesCollectionRef.path,
          operation: 'create',
          requestResourceData: address,
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({ variant: 'destructive', title: 'Hata', description: 'Adres eklenirken bir sorun oluştu.' });
      });
  };

  const deleteAddress = (id: string) => {
    if (!addressesCollectionRef) return;
    const addressDocRef = doc(addressesCollectionRef, id);
    deleteDoc(addressDocRef)
      .then(() => {
        toast({ title: 'Başarılı', description: 'Adresiniz silindi.' });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: addressDocRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({ variant: 'destructive', title: 'Hata', description: 'Adres silinirken bir sorun oluştu.' });
      });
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

  const isAppLoading = isAuthLoading || isProfileLoading || areAddressesLoading || isProductsLoading || isPricesLoading;

  const value: KilerContextType = {
    cart, user, userProfile, isUserLoading: isAppLoading, authLoading,
    products, pantry, favorites, orders, chefScore, priceMatrix, flashingProducts, generatedRecipes,
    addresses,
    selectedAddressId,
    isCartOpen, isCompareOpen, selectedProduct, selectedRecipe, pendingCheckout, transferState,
    aiPrompt, isListening, isAiGenerating,
    liveProducts, livePriceMatrix, isLiveSearching,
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
