"use client";

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { X, Plus, Minus, Check, Clock, CookingPot, Users, ShoppingBag, Box, CheckCircle2, Repeat, Trophy, Activity, Beef, Wheat, Droplets, ArrowRight, ChefHat, Heart, ShieldCheck, Sparkles, AlertTriangle } from 'lucide-react';
import { useKilerContext } from '@/context/KilerContext';
import { useSupabaseRecipeLikes } from '@/hooks/useSupabaseRecipeLikes';
import { getSafeProduct, formatAmount, getScaledAmount } from '@/lib/data';
import { getImageUrl } from '@/lib/placeholder-images';
import { getRecipeProductNameById, toNutritionKey, inferNutritionFromName } from '@/lib/product-utils';
import type { RecipeIngredient } from '@/lib/types';
import { cn, formatTRY } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { NutritionBar } from '@/components/app/NutritionBar';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';

type VerifiedNutritionSource =
  | 'verified'
  | 'official'
  | 'label'
  | 'usda'
  | 'tkb'
  | 'rule';
type EstimatedNutritionSource = 'ai_estimate' | 'ai';

type NutritionCacheRow = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  source?: string;
  confidence?: number;
};

const VERIFIED_NUTRITION_SOURCES = new Set<VerifiedNutritionSource>([
  'verified',
  'official',
  'label',
  'usda',
  'tkb',
  'rule',
]);
const ESTIMATED_NUTRITION_SOURCES = new Set<EstimatedNutritionSource>(['ai_estimate', 'ai']);
const MIN_NUTRITION_COVERAGE_FOR_DISPLAY = 0.6;
const MIN_ESTIMATED_CONFIDENCE = 0.65;

export default function RecipeDetailModal() {
  const { products, selectedRecipe, setSelectedRecipe, pantry, addToCart, openCart, getMinPriceData } = useKilerContext();
  const { toast } = useToast();
  const { likes, isLiked, toggleLike } = useSupabaseRecipeLikes(selectedRecipe?.id || '');
  const [servingsCount, setServingsCount] = useState(1);
  const [recipeSelectedItems, setRecipeSelectedItems] = useState<string[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [swappedIngredients, setSwappedIngredients] = useState<Record<string, string>>({});
  const [modalImageSrc, setModalImageSrc] = useState('');
  const [nutritionCacheByKey, setNutritionCacheByKey] = useState<Record<string, NutritionCacheRow>>({});

  useEffect(() => {
    if (selectedRecipe) {
      setModalImageSrc(getImageUrl(selectedRecipe.image));
      setServingsCount(selectedRecipe.baseServings);
      const initialSelected: string[] = [];
      selectedRecipe.ingredients.forEach(ing => {
        if (!pantry[ing.productId]) {
          initialSelected.push(ing.productId);
        }
      });
      setRecipeSelectedItems(initialSelected);
      setCompletedSteps([]);
      setSwappedIngredients({});
    }
  }, [selectedRecipe, pantry]);

  useEffect(() => {
    let cancelled = false;

    const loadNutritionCache = async () => {
      if (!selectedRecipe) {
        setNutritionCacheByKey({});
        return;
      }

      const keySet = new Set<string>();
      selectedRecipe.ingredients.forEach((ing) => {
        const activeProductId = swappedIngredients[ing.productId] || ing.productId;
        const activeProduct = getSafeProduct(products, activeProductId);
        if (activeProduct && activeProduct.id !== 'p_fallback') {
          const productKey = toNutritionKey(activeProduct.name);
          if (productKey) keySet.add(productKey);
        }

        const recipeName = getRecipeProductNameById(ing.productId);
        if (recipeName) {
          const recipeKey = toNutritionKey(recipeName);
          if (recipeKey) keySet.add(recipeKey);
        }
      });

      const keys = Array.from(keySet);
      if (!keys.length) {
        setNutritionCacheByKey({});
        return;
      }

      const { data, error } = await supabase
        .from('nutrition_cache')
        .select('name_key, kcal, protein, carbs, fat, source, confidence')
        .in('name_key', keys);

      if (cancelled) return;
      if (error || !data) {
        setNutritionCacheByKey({});
        return;
      }

      const nextMap: Record<string, NutritionCacheRow> = {};
      data.forEach((row: any) => {
        if (!row?.name_key) return;
      const source = String(row?.source || '').toLowerCase();
        const confidence = row?.confidence != null ? Number(row.confidence) : undefined;
        const isVerified = VERIFIED_NUTRITION_SOURCES.has(source as VerifiedNutritionSource);
        const isEstimated = ESTIMATED_NUTRITION_SOURCES.has(source as EstimatedNutritionSource);
        const kcal = Number(row.kcal) || 0;
        const protein = Number(row.protein) || 0;
        const carbs = Number(row.carbs) || 0;
        const fat = Number(row.fat) || 0;
        const hasAnyMacro = kcal > 0 || protein > 0 || carbs > 0 || fat > 0;
        if (!isVerified && !isEstimated && !hasAnyMacro) return;
        if (isEstimated && confidence != null && confidence < MIN_ESTIMATED_CONFIDENCE) return;
        nextMap[row.name_key] = {
          kcal,
          protein,
          carbs,
          fat,
          source: source || 'rule',
          confidence,
        };
      });
      setNutritionCacheByKey(nextMap);
    };

    loadNutritionCache();
    return () => {
      cancelled = true;
    };
  }, [selectedRecipe, products, swappedIngredients]);

  useEffect(() => {
    let cancelled = false;

    const healNutritionCache = async () => {
      if (!selectedRecipe) return;

      const itemMap = new Map<string, { name: string; nameKey: string }>();
      selectedRecipe.ingredients.forEach((ing) => {
        const recipeName = getRecipeProductNameById(ing.productId);
        if (recipeName) {
          const key = toNutritionKey(recipeName);
          if (key) itemMap.set(key, { name: recipeName, nameKey: key });
        }
        const activeProductId = swappedIngredients[ing.productId] || ing.productId;
        const activeProduct = getSafeProduct(products, activeProductId);
        if (activeProduct && activeProduct.id !== 'p_fallback') {
          const key = toNutritionKey(activeProduct.name);
          if (key) itemMap.set(key, { name: activeProduct.name, nameKey: key });
        }
      });

      if (!itemMap.size) return;
      const items = Array.from(itemMap.values());

      const res = await fetch('/api/recipe-nutrition-estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (cancelled || !data?.success || !Array.isArray(data?.rows)) return;

      const nextEntries: Record<string, NutritionCacheRow> = {};
      data.rows.forEach((row: any) => {
        const nameKey = String(row?.name_key || '');
        if (!nameKey) return;
        nextEntries[nameKey] = {
          kcal: Number(row?.kcal) || 0,
          protein: Number(row?.protein) || 0,
          carbs: Number(row?.carbs) || 0,
          fat: Number(row?.fat) || 0,
          source: String(row?.source || '').toLowerCase() || 'rule',
          confidence: row?.confidence != null ? Number(row.confidence) : undefined,
        };
      });

      if (Object.keys(nextEntries).length) {
        setNutritionCacheByKey((prev) => ({ ...prev, ...nextEntries }));
      }
    };

    healNutritionCache();
    return () => {
      cancelled = true;
    };
  }, [selectedRecipe, products, swappedIngredients]);

  const handleCloseRecipe = () => {
    setSelectedRecipe(null);
  };

  const toggleRecipeIngredient = (currentProductId: string) => {
    setRecipeSelectedItems(prev => prev.includes(currentProductId) ? prev.filter(id => id !== currentProductId) : [...prev, currentProductId]);
  };

  const toggleRecipeStep = (index: number) => {
    setCompletedSteps(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]);
  };

  const handleSwapIngredient = (originalId: string, substitutes: string[], e: React.MouseEvent) => {
    e.stopPropagation();
    const currentActiveId = swappedIngredients[originalId] || originalId;
    const allOptions = [originalId, ...substitutes];
    const currentIndex = allOptions.indexOf(currentActiveId);
    const nextIndex = (currentIndex + 1) % allOptions.length;
    const newIdToUse = allOptions[nextIndex];

    setSwappedIngredients(prev => ({ ...prev, [originalId]: newIdToUse }));
    setRecipeSelectedItems(prev => {
      const isSelected = prev.includes(currentActiveId);
      let newSelection = prev.filter(id => id !== currentActiveId);
      if (isSelected && !pantry[newIdToUse]) {
        newSelection.push(newIdToUse);
      }
      return newSelection;
    });
  };

  const addSmartRecipeToCart = () => {
    if (!selectedRecipe || recipeSelectedItems.length === 0) return;
    const multiplier = Math.max(0.1, servingsCount / (selectedRecipe.baseServings || 1));
    selectedRecipe.ingredients.forEach(ing => {
      const activeProductId = swappedIngredients[ing.productId] || ing.productId;
      if (recipeSelectedItems.includes(activeProductId)) {
        const activeProduct = getSafeProduct(products, activeProductId);
        const totalNeeded = getScaledAmount(ing, multiplier);
        const packagesToBuy = Math.max(1, Math.ceil(totalNeeded / activeProduct.baseAmount));
        addToCart(activeProduct, packagesToBuy);
      }
    });
    handleCloseRecipe();
    openCart();
  };

  const addAllRecipeIngredientsToCart = () => {
    if (!selectedRecipe) return;
    const multiplier = Math.max(0.1, servingsCount / (selectedRecipe.baseServings || 1));
    let added = 0;

    selectedRecipe.ingredients.forEach((ing) => {
      const activeProductId = swappedIngredients[ing.productId] || ing.productId;
      const activeProduct = getSafeProduct(products, activeProductId);
      if (!activeProduct || activeProduct.id === 'p_fallback') return;
      if (pantry[activeProduct.id]) return;

      const totalNeeded = getScaledAmount(ing, multiplier);
      const packagesToBuy = Math.max(1, Math.ceil(totalNeeded / activeProduct.baseAmount));
      addToCart(activeProduct, packagesToBuy);
      added += 1;
    });

    if (added > 0) {
      toast({ title: 'Malzemeler Eklendi', description: `${added} ürün sepete eklendi.` });
      openCart();
      return;
    }
    toast({ title: 'Eklenecek Ürün Yok', description: 'Erzakta olmayan uygun ürün bulunamadı.' });
  };

  const recipeModalTotal = useMemo(() => {
    if (!selectedRecipe) return 0;
    const multiplier = Math.max(0.1, servingsCount / (selectedRecipe.baseServings || 1));
    const sum = selectedRecipe.ingredients.reduce((acc, ing) => {
      const activeProductId = swappedIngredients[ing.productId] || ing.productId;
      if (!recipeSelectedItems.includes(activeProductId)) return acc;
      const activeProduct = getSafeProduct(products, activeProductId);
      const totalNeeded = getScaledAmount(ing, multiplier);
      const packagesToBuy = Math.max(1, Math.ceil(totalNeeded / activeProduct.baseAmount));
      const { price } = getMinPriceData(activeProductId);
      return acc + (price * packagesToBuy);
    }, 0);
    return Number(sum.toFixed(2));
  }, [selectedRecipe, products, recipeSelectedItems, getMinPriceData, servingsCount, swappedIngredients]);

  const recipePricePerServing = useMemo(() => {
    const safeServings = Math.max(1, servingsCount || 1);
    return recipeModalTotal / safeServings;
  }, [recipeModalTotal, servingsCount]);

  const recipeMacrosPerServing = useMemo(() => {
    if (!selectedRecipe) return null;
    let perServingKcal = 0;
    let perServingProtein = 0;
    let perServingCarbs = 0;
    let perServingFat = 0;
    let usesEstimatedData = false;

    const baseServings = Math.max(1, selectedRecipe.baseServings || 1);

    const getNutritionMultiplier = (amount: number, reqUnit: string, fallbackUnitType: 'kg' | 'L' | 'adet') => {
      const unit = (reqUnit || '').toLowerCase();
      if (unit === 'adet') return amount;
      if (unit === 'kg' || unit === 'l') return amount * 10; // per 100g/100ml
      if (unit === 'g' || unit === 'ml') return amount / 100; // per 100g/100ml

      if (fallbackUnitType === 'adet') return amount;
      return amount * 10;
    };

    const getEffectiveNutrition = (product: ReturnType<typeof getSafeProduct>, sourceIngredientId: string) => {
      const byProductName = nutritionCacheByKey[toNutritionKey(product.name)];
      if (byProductName) return byProductName;
      const recipeIngredientName = getRecipeProductNameById(sourceIngredientId);
      if (recipeIngredientName) {
        const byRecipeName = nutritionCacheByKey[toNutritionKey(recipeIngredientName)];
        if (byRecipeName) return byRecipeName;
      }

      // Runtime fallback: cache boşsa ürün üzerindeki veya isimden türetilen makroları kullan.
      if (product?.nutrition) {
        return {
          kcal: Number(product.nutrition.kcal) || 0,
          protein: Number(product.nutrition.protein) || 0,
          carbs: Number(product.nutrition.carbs) || 0,
          fat: Number(product.nutrition.fat) || 0,
          source: 'rule',
          confidence: 0.9,
        };
      }

      const inferred = inferNutritionFromName(recipeIngredientName || product.name);
      if (!inferred) return null;
      return {
        kcal: Number(inferred.kcal) || 0,
        protein: Number(inferred.protein) || 0,
        carbs: Number(inferred.carbs) || 0,
        fat: Number(inferred.fat) || 0,
        source: 'rule',
        confidence: 0.9,
      };
    };

    let resolvedIngredientCount = 0;

    selectedRecipe.ingredients.forEach(ing => {
      const activeProductId = swappedIngredients[ing.productId] || ing.productId;
      if (!recipeSelectedItems.includes(activeProductId)) return;
      const activeProduct = getSafeProduct(products, activeProductId);
      const nutrition = getEffectiveNutrition(activeProduct, ing.productId);
      if (!nutrition) return;
      if (String(nutrition.source || '').toLowerCase() === 'ai_estimate') usesEstimatedData = true;
      resolvedIngredientCount += 1;

      // Porsiyon başına değer, baseServings'e göre sabit hesaplanır.
      const perServingAmount = ing.reqAmount / baseServings;
      const nutritionMultiplier = getNutritionMultiplier(perServingAmount, ing.reqUnit, activeProduct.unitType);

      perServingKcal += (nutrition.kcal || 0) * nutritionMultiplier;
      perServingProtein += (nutrition.protein || 0) * nutritionMultiplier;
      perServingCarbs += (nutrition.carbs || 0) * nutritionMultiplier;
      perServingFat += (nutrition.fat || 0) * nutritionMultiplier;
    });

    const selectedIngredientCount = selectedRecipe.ingredients.filter((ing) => {
      const activeProductId = swappedIngredients[ing.productId] || ing.productId;
      return recipeSelectedItems.includes(activeProductId);
    }).length;

    if (resolvedIngredientCount === 0) return null;

    const currentServings = Math.max(1, servingsCount || 1);
    const round1 = (v: number) => Math.max(0, Number(v.toFixed(1)));
    const totalProtein = perServingProtein * currentServings;
    const totalCarbs = perServingCarbs * currentServings;
    const totalFat = perServingFat * currentServings;
    return {
      totalKcal: round1(perServingKcal * currentServings),
      kcal: round1(perServingKcal),
      totalProtein: round1(totalProtein),
      totalCarbs: round1(totalCarbs),
      totalFat: round1(totalFat),
      protein: round1(perServingProtein),
      carbs: round1(perServingCarbs),
      fat: round1(perServingFat),
      estimated: usesEstimatedData,
      coverageRatio: selectedIngredientCount > 0 ? resolvedIngredientCount / selectedIngredientCount : 0,
      coveredIngredients: resolvedIngredientCount,
      selectedIngredients: selectedIngredientCount,
    };
  }, [selectedRecipe, products, swappedIngredients, recipeSelectedItems, servingsCount, nutritionCacheByKey]);

  const isNutritionDisplaySafe = useMemo(() => {
    if (!selectedRecipe || !recipeMacrosPerServing) return false;

    if (recipeMacrosPerServing.coverageRatio < MIN_NUTRITION_COVERAGE_FOR_DISPLAY) return false;

    const selectedIngredientNames = selectedRecipe.ingredients
      .filter((ing) => {
        const activeProductId = swappedIngredients[ing.productId] || ing.productId;
        return recipeSelectedItems.includes(activeProductId);
      })
      .map((ing) => getRecipeProductNameById(ing.productId) || '')
      .join(' ')
      .toLocaleLowerCase('tr-TR');

    const expectedCarb = /(pirinç|makarna|un|şeker|patates|ekmek|bulgur)/.test(selectedIngredientNames);
    const expectedProtein = /(tavuk|et|kıyma|yumurta|yoğurt|peynir|süt)/.test(selectedIngredientNames);
    const expectedFat = /(yağ|tereyağ|zeytinyağı)/.test(selectedIngredientNames);

    if (expectedCarb && recipeMacrosPerServing.totalCarbs <= 0) return false;
    if (expectedProtein && recipeMacrosPerServing.totalProtein <= 0) return false;
    if (expectedFat && recipeMacrosPerServing.totalFat <= 0) return false;

    return true;
  }, [selectedRecipe, recipeMacrosPerServing, swappedIngredients, recipeSelectedItems]);

  const nutritionTrustSummary = useMemo(() => {
    if (!selectedRecipe) return null;
    let verifiedCount = 0;
    let estimatedCount = 0;
    const estimatedConfidences: number[] = [];

    const getEffectiveNutrition = (product: ReturnType<typeof getSafeProduct>, sourceIngredientId: string) => {
      const byProductName = nutritionCacheByKey[toNutritionKey(product.name)];
      if (byProductName) return byProductName;
      const recipeIngredientName = getRecipeProductNameById(sourceIngredientId);
      if (recipeIngredientName) {
        const byRecipeName = nutritionCacheByKey[toNutritionKey(recipeIngredientName)];
        if (byRecipeName) return byRecipeName;
      }

      if (product?.nutrition) {
        return {
          kcal: Number(product.nutrition.kcal) || 0,
          protein: Number(product.nutrition.protein) || 0,
          carbs: Number(product.nutrition.carbs) || 0,
          fat: Number(product.nutrition.fat) || 0,
          source: 'rule',
          confidence: 0.9,
        };
      }

      const inferred = inferNutritionFromName(recipeIngredientName || product.name);
      if (!inferred) return null;
      return {
        kcal: Number(inferred.kcal) || 0,
        protein: Number(inferred.protein) || 0,
        carbs: Number(inferred.carbs) || 0,
        fat: Number(inferred.fat) || 0,
        source: 'rule',
        confidence: 0.9,
      };
    };

    selectedRecipe.ingredients.forEach((ing) => {
      const activeProductId = swappedIngredients[ing.productId] || ing.productId;
      if (!recipeSelectedItems.includes(activeProductId)) return;
      const activeProduct = getSafeProduct(products, activeProductId);
      const nutrition = getEffectiveNutrition(activeProduct, ing.productId);
      if (!nutrition) return;

      const source = String(nutrition.source || '').toLowerCase();
      if (VERIFIED_NUTRITION_SOURCES.has(source as VerifiedNutritionSource)) {
        verifiedCount += 1;
        return;
      }
      if (ESTIMATED_NUTRITION_SOURCES.has(source as EstimatedNutritionSource)) {
        estimatedCount += 1;
        if (nutrition.confidence != null) estimatedConfidences.push(Number(nutrition.confidence));
      }
    });

    const total = verifiedCount + estimatedCount;
    if (!total) return null;

    const avgEstimatedConfidence = estimatedConfidences.length
      ? estimatedConfidences.reduce((sum, value) => sum + value, 0) / estimatedConfidences.length
      : null;

    const confidenceScore = total > 0
      ? (verifiedCount + (avgEstimatedConfidence ?? 0.75) * estimatedCount) / total
      : 0;

    return {
      verifiedCount,
      estimatedCount,
      total,
      avgEstimatedConfidence,
      confidenceScore,
    };
  }, [selectedRecipe, products, swappedIngredients, recipeSelectedItems, nutritionCacheByKey]);


  if (!selectedRecipe) return null;

  return (
    <Dialog open={!!selectedRecipe} onOpenChange={(isOpen) => !isOpen && handleCloseRecipe()}>
      <DialogContent hideClose className="max-w-2xl p-0 gap-0 rounded-t-[32px] sm:rounded-[32px] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex-1 overflow-y-auto max-h-[85dvh]">
          <div className="relative h-64 sm:h-80 w-full flex-shrink-0">
            <Image
              src={modalImageSrc || getImageUrl(selectedRecipe.image)}
              alt={selectedRecipe.title}
              fill
              className="object-cover"
              onError={() => setModalImageSrc('https://placehold.co/1200x800/e5e7eb/6b7280?text=Makul+Market')}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-slate-900/20 to-slate-900/40"></div>

            <div className="absolute top-5 right-5 flex gap-2 z-50">
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => { e.stopPropagation(); toggleLike(); }}
                className={cn(
                  "w-10 h-10 rounded-full backdrop-blur-md transition-all active:scale-90 shadow-lg",
                  isLiked ? "bg-rose-500 text-white hover:bg-rose-600" : "bg-white/20 text-white hover:bg-white/40"
                )}
              >
                <Heart className={cn("w-5 h-5", isLiked && "fill-current")} />
              </Button>
              <Button size="icon" variant="ghost" onClick={handleCloseRecipe} className="w-10 h-10 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/40 active:scale-90"><X className="w-5 h-5" /></Button>
            </div>
          </div>
          <div className="px-6 relative -mt-8 bg-card rounded-t-[32px] pt-8 z-10">
            <DialogHeader>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="bg-primary text-primary-foreground text-xs font-black px-3 py-1.5 rounded-lg uppercase tracking-wide shadow-lg shadow-primary/20">{selectedRecipe.category}</span>
                <span className="bg-accent text-accent-foreground text-xs font-black px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-lg shadow-accent/20"><Trophy className="w-3.5 h-3.5" /> +{selectedRecipe.xpReward} XP</span>
                {likes > 0 && <span className="bg-rose-100 text-rose-600 text-xs font-black px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-lg shadow-rose-100/20"><Heart className="w-3.5 h-3.5 fill-current" /> {likes} Beğeni</span>}
              </div>
              <DialogTitle className="text-2xl sm:text-3xl font-black text-foreground leading-tight text-left">{selectedRecipe.title}</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground font-medium text-left pt-2">{selectedRecipe.description}</DialogDescription>
            </DialogHeader>

            <div className="flex items-center justify-between py-4 border-y my-6">
              <div className="text-center px-2 sm:px-4 border-r flex-1"><Clock className="w-5 h-5 text-muted-foreground mx-auto mb-1" /><p className="text-[11px] sm:text-xs font-bold text-muted-foreground uppercase">Hazırlama</p><p className="text-sm font-black text-foreground">{selectedRecipe.prepTime || '-'}</p></div>
              <div className="text-center px-2 sm:px-4 border-r flex-1"><CookingPot className="w-5 h-5 text-muted-foreground mx-auto mb-1" /><p className="text-[11px] sm:text-xs font-bold text-muted-foreground uppercase">Pişirme</p><p className="text-sm font-black text-foreground">{selectedRecipe.cookTime || '-'}</p></div>
              <div className="text-center px-2 sm:px-4 flex-1 flex flex-col items-center justify-center">
                <Users className="w-5 h-5 text-muted-foreground mx-auto mb-1" /><p className="text-xs font-bold text-muted-foreground uppercase mb-1">Porsiyon</p>
                <div className="flex items-center bg-secondary rounded-lg p-0.5 select-none">
                  <Button size="icon" variant="ghost" onClick={() => setServingsCount(Math.max(1, servingsCount - 1))} className="w-6 h-6 rounded-md"><Minus className="w-3.5 h-3.5" /></Button>
                  <span className="text-sm font-black text-foreground w-6 text-center">{servingsCount}</span>
                  <Button size="icon" variant="ghost" onClick={() => setServingsCount(servingsCount + 1)} className="w-6 h-6 rounded-md"><Plus className="w-3.5 h-3.5" /></Button>
                </div>
              </div>
            </div>
            {recipeMacrosPerServing && isNutritionDisplaySafe && (
              <div className="mb-8">
                <h4 className="text-[11px] sm:text-xs font-black text-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5"><Activity className="w-4 h-4 text-destructive" /> {recipeMacrosPerServing.estimated ? 'Makul Şef AI Analizi' : 'Makul Şef Analiz'} <span className="text-muted-foreground normal-case tracking-normal">({servingsCount} Porsiyon Toplam: {recipeMacrosPerServing.totalKcal} kcal • 1 Porsiyon: {recipeMacrosPerServing.kcal} kcal)</span></h4>
                {nutritionTrustSummary && (
                  <div className={cn(
                    "mb-3 rounded-xl border px-3 py-2 text-[11px] font-semibold flex flex-wrap items-center gap-2",
                    nutritionTrustSummary.confidenceScore >= 0.9
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : nutritionTrustSummary.confidenceScore >= 0.8
                        ? "border-blue-200 bg-blue-50 text-blue-800"
                        : "border-amber-200 bg-amber-50 text-amber-800"
                  )}>
                    {nutritionTrustSummary.confidenceScore >= 0.8 ? (
                      <ShieldCheck className="w-4 h-4" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    <span>
                      Kaynak Güveni: %{Math.round(nutritionTrustSummary.confidenceScore * 100)}
                    </span>
                    <span className="opacity-80">•</span>
                    <span>Doğrulanmış: {nutritionTrustSummary.verifiedCount}</span>
                    <span className="opacity-80">•</span>
                    <span className="inline-flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> AI Tahmin: {nutritionTrustSummary.estimatedCount}</span>
                  </div>
                )}
                {recipeMacrosPerServing.coverageRatio < 1 && (
                  <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                    Besin hesabı kısmi veriden üretildi ({recipeMacrosPerServing.coveredIngredients}/{recipeMacrosPerServing.selectedIngredients} malzeme bulundu).
                  </div>
                )}
                <div className="space-y-3">
                  <NutritionBar label="Protein" value={recipeMacrosPerServing.totalProtein} unit="g" icon={Beef} color="bg-blue-500" max={200} />
                  <NutritionBar label="Karbonhidrat" value={recipeMacrosPerServing.totalCarbs} unit="g" icon={Wheat} color="bg-amber-500" max={500} />
                  <NutritionBar label="Yağ" value={recipeMacrosPerServing.totalFat} unit="g" icon={Droplets} color="bg-rose-500" max={200} />
                </div>
              </div>
            )}
            {(!recipeMacrosPerServing || !isNutritionDisplaySafe) && (
              <div className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-xs font-bold text-amber-800">
                  Bu tarif için güvenilir ve tutarlı besin verisi henüz hazır değil. Yanlış bilgi göstermemek için analiz gizlendi.
                </p>
              </div>
            )}
          </div>
          <div className="px-6 pb-8">
            <section className="mb-8">
              <h4 className="text-xl font-black text-foreground mb-5 flex items-center gap-2"><ChefHat className="w-6 h-6 text-primary" /> Adım Adım Nasıl Yapılır?</h4>
              <div className="space-y-3">
                {selectedRecipe.steps.map((step, idx) => (
                  <div key={idx} onClick={() => toggleRecipeStep(idx)} className={cn('flex gap-4 items-start p-4 rounded-2xl border cursor-pointer transition-all active:scale-[0.99] select-none', completedSteps.includes(idx) ? 'bg-secondary border-transparent opacity-60' : 'bg-card border-gray-100 shadow-sm hover:border-primary/20')}>
                    <div className={cn('w-8 h-8 rounded-full font-black text-sm flex items-center justify-center flex-shrink-0 shadow-md transition-colors', completedSteps.includes(idx) ? 'bg-emerald-500 text-white' : 'bg-primary text-primary-foreground')}>
                      {completedSteps.includes(idx) ? <Check className="w-4 h-4 stroke-[3]" /> : idx + 1}
                    </div>
                    <p className={cn('text-sm leading-relaxed transition-all', completedSteps.includes(idx) ? 'text-muted-foreground line-through' : 'text-secondary-foreground font-medium')}>{step}</p>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <div className="mb-4 flex items-center justify-between gap-3">
                <h4 className="text-lg font-black text-foreground flex items-center gap-2"><ShoppingBag className="w-5 h-5 text-primary" /> Malzeme Listesi</h4>
                <Button type="button" size="sm" className="font-black" onClick={addAllRecipeIngredientsToCart}>
                  Tümünü Sepete Ekle
                </Button>
              </div>
              <div className="bg-emerald-50 border border-emerald-200/50 p-4 rounded-2xl flex gap-3 items-start mb-4">
                <Box className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-black text-emerald-900">Erzak & Porsiyon</h4>
                  <p className="text-xs font-medium text-emerald-700 mt-1 leading-tight">Gramajlar porsiyona göre ayarlandı. Erzak dolabındakiler sepetten çıkarıldı.</p>
                </div>
              </div>
              <div className="space-y-3 select-none">
                {selectedRecipe.ingredients.map((ing, i) => (
                  <IngredientItem
                    key={i}
                    ing={ing}
                    isSelected={recipeSelectedItems.includes(swappedIngredients[ing.productId] || ing.productId)}
                    onToggle={toggleRecipeIngredient}
                    servingsCount={servingsCount}
                    baseServings={selectedRecipe.baseServings}
                    swappedId={swappedIngredients[ing.productId]}
                    onSwap={handleSwapIngredient}
                    getScaledAmount={getScaledAmount}
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
        <div className="p-4 sm:p-5 bg-card border-t pb-safe flex-shrink-0 z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="w-full sm:w-auto">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Eklenecek Tutar</span>
            <span className="text-2xl sm:text-3xl font-black text-primary leading-none block">{formatTRY(recipeModalTotal)}</span>
            <span className="text-[11px] font-semibold text-muted-foreground block mt-1">Porsiyon başı yaklaşık: {formatTRY(recipePricePerServing)}</span>
          </div>
          <Button onClick={addSmartRecipeToCart} disabled={recipeSelectedItems.length === 0} className="h-14 px-6 text-base font-black rounded-2xl shadow-xl shadow-primary/30 w-full sm:w-auto sm:flex-1">
            {recipeSelectedItems.length > 0 ? `Sepete At & İlerle` : 'Malzeme Seçin'}
            {recipeSelectedItems.length > 0 && <ArrowRight className="w-5 h-5 ml-2" />}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function IngredientItem({
  ing, isSelected, onToggle, servingsCount, baseServings, swappedId, onSwap, getScaledAmount
}: {
  ing: RecipeIngredient, isSelected: boolean, onToggle: (id: string) => void, servingsCount: number, baseServings: number, swappedId: string | undefined, onSwap: (id: string, subs: string[], e: React.MouseEvent) => void,
  getScaledAmount: (ing: RecipeIngredient, multiplier: number) => number
}) {
  const { pantry, getMinPriceData, products, addToCart } = useKilerContext();
  const { toast } = useToast();

  const activeProductId = swappedId || ing.productId;
  const activeProduct = getSafeProduct(products, activeProductId);
  const isMissingProduct = activeProduct.id === 'p_fallback';
  const inPantry = pantry[activeProduct.id];

  const multiplier = Math.max(0.1, servingsCount / (baseServings || 1));
  const totalNeededAmount = getScaledAmount(ing, multiplier);
  const packagesToBuy = Math.max(1, Math.ceil(totalNeededAmount / activeProduct.baseAmount));
  const formattedNeeded = formatAmount(totalNeededAmount, ing.reqUnit);
  const { price } = getMinPriceData(activeProduct.id);

  const addSingleIngredientToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isMissingProduct || inPantry) return;
    addToCart(activeProduct, packagesToBuy);
    toast({
      title: 'Ürün Sepete Eklendi',
      description: `${activeProduct.name} (${packagesToBuy} paket) eklendi.`,
    });
  };

  return (
    <div onClick={() => onToggle(activeProductId)} className={cn('flex items-center gap-3 p-3 rounded-2xl shadow-sm border transition-all cursor-pointer active:scale-[0.99]', isSelected ? 'bg-card border-primary/20 shadow-md' : 'bg-secondary/50 border-gray-200 opacity-60 grayscale-[30%]')}>
      <div className={cn('w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 transition-colors border-2', isSelected ? 'bg-primary border-primary text-primary-foreground' : 'border-slate-300 bg-card')}>
        {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
      </div>
      <div className="w-14 h-14 rounded-xl bg-white p-1.5 flex-shrink-0 border"><Image src={getImageUrl(activeProduct.image)} alt={activeProduct.name} width={56} height={56} className="w-full h-full object-contain mix-blend-multiply" /></div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className={cn('text-sm font-black leading-tight', isSelected ? 'text-foreground' : 'text-muted-foreground line-through')}>{activeProduct.name}</span>
          {ing.substitutes && ing.substitutes.length > 0 && <Button variant="outline" size="sm" onClick={(e) => onSwap(ing.productId, ing.substitutes!, e)} className="h-auto text-xs px-1.5 py-0.5 rounded gap-1 active:scale-95"><Repeat className="w-3 h-3" /> Değiştir</Button>}
        </div>
        {inPantry ? <div className="text-[10px] font-black text-emerald-600 flex items-center gap-1 mt-1 bg-emerald-100/50 inline-flex px-1.5 py-0.5 rounded"><CheckCircle2 className="w-3 h-3" /> Erzak Dolabında</div> : <div className="text-[11px] font-medium text-muted-foreground mt-0.5">Gereken: <span className="font-bold text-foreground">{formattedNeeded}</span></div>}
      </div>
      <div className="text-right space-y-1.5">
        <div className={cn('font-black text-base transition-colors', isSelected ? 'text-primary' : 'text-slate-400')}>
          {isMissingProduct ? 'Ürün Eşleşmedi' : `Toplam: ${formatTRY(price * packagesToBuy)}`}
        </div>
        <div className="text-[10px] font-bold text-muted-foreground text-right">
          Birim: {formatTRY(price)} / paket
        </div>
        <div className="text-[10px] font-bold text-muted-foreground uppercase text-center bg-secondary rounded px-1">Alınacak: {packagesToBuy} Paket</div>
        <Button
          type="button"
          size="sm"
          className="h-8 px-3 text-xs font-black"
          onClick={addSingleIngredientToCart}
          disabled={isMissingProduct || Boolean(inPantry)}
        >
          Sepete Ekle
        </Button>
      </div>
    </div>
  );
}
