"use client";

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { X, Plus, Minus, Check, Clock, CookingPot, Users, ShoppingBag, Box, CheckCircle2, Repeat, Trophy, Activity, Beef, Wheat, Droplets, ArrowRight, ChefHat, Heart } from 'lucide-react';
import { useKilerContext } from '@/context/KilerContext';
import { useSupabaseRecipeLikes } from '@/hooks/useSupabaseRecipeLikes';
import { getSafeProduct, formatAmount, getScaledAmount } from '@/lib/data';
import { getImageUrl } from '@/lib/placeholder-images';
import { inferNutritionFromName, inferNutritionFromRecipeProductId } from '@/lib/product-utils';
import type { RecipeIngredient } from '@/lib/types';
import { cn, formatTRY } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { NutritionBar } from '@/components/app/NutritionBar';

export default function RecipeDetailModal() {
  const { products, selectedRecipe, setSelectedRecipe, pantry, addToCart, openCart, getMinPriceData } = useKilerContext();
  const { likes, isLiked, toggleLike } = useSupabaseRecipeLikes(selectedRecipe?.id || '');
  const [servingsCount, setServingsCount] = useState(1);
  const [recipeSelectedItems, setRecipeSelectedItems] = useState<string[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [swappedIngredients, setSwappedIngredients] = useState<Record<string, string>>({});
  const [modalImageSrc, setModalImageSrc] = useState('');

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
    let totalKcal = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    const multiplier = Math.max(0.1, servingsCount / (selectedRecipe.baseServings || 1));

    const getNutritionMultiplier = (amount: number, reqUnit: string, fallbackUnitType: 'kg' | 'L' | 'adet') => {
      const unit = (reqUnit || '').toLowerCase();
      if (unit === 'adet') return amount;
      if (unit === 'kg' || unit === 'l') return amount * 10; // per 100g/100ml
      if (unit === 'g' || unit === 'ml') return amount / 100; // per 100g/100ml

      if (fallbackUnitType === 'adet') return amount;
      return amount * 10;
    };

    const getEffectiveNutrition = (product: ReturnType<typeof getSafeProduct>) => {
      const n = product.nutrition;
      const hasDirectNutrition = !!n && ((n.kcal || 0) > 0 || (n.protein || 0) > 0 || (n.carbs || 0) > 0 || (n.fat || 0) > 0);
      if (hasDirectNutrition && n) return n;
      return inferNutritionFromName(product.name);
    };

    selectedRecipe.ingredients.forEach(ing => {
      const activeProductId = swappedIngredients[ing.productId] || ing.productId;
      if (!recipeSelectedItems.includes(activeProductId)) return;
      const activeProduct = getSafeProduct(products, activeProductId);
      const nutrition =
        getEffectiveNutrition(activeProduct)
        || inferNutritionFromRecipeProductId(ing.productId);
      if (!nutrition) return;

      const scaledAmount = getScaledAmount(ing, multiplier);
      const nutritionMultiplier = getNutritionMultiplier(scaledAmount, ing.reqUnit, activeProduct.unitType);

      totalKcal += (nutrition.kcal || 0) * nutritionMultiplier;
      totalProtein += (nutrition.protein || 0) * nutritionMultiplier;
      totalCarbs += (nutrition.carbs || 0) * nutritionMultiplier;
      totalFat += (nutrition.fat || 0) * nutritionMultiplier;
    });

    const currentServings = Math.max(1, servingsCount || 1);
    return {
      totalKcal: Math.max(0, Math.round(totalKcal)),
      kcal: Math.max(0, Math.round(totalKcal / currentServings)),
      protein: Math.max(0, Math.round(totalProtein / currentServings)),
      carbs: Math.max(0, Math.round(totalCarbs / currentServings)),
      fat: Math.max(0, Math.round(totalFat / currentServings)),
    };
  }, [selectedRecipe, products, swappedIngredients, recipeSelectedItems, servingsCount]);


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
            {recipeMacrosPerServing && (
              <div className="mb-8">
                <h4 className="text-[11px] sm:text-xs font-black text-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5"><Activity className="w-4 h-4 text-destructive" /> Makul Şef Analiz <span className="text-muted-foreground normal-case tracking-normal">({servingsCount} Porsiyon Toplam: {recipeMacrosPerServing.totalKcal} kcal • 1 Porsiyon: {recipeMacrosPerServing.kcal} kcal)</span></h4>
                <div className="space-y-3">
                  <NutritionBar label="Protein" value={recipeMacrosPerServing.protein} unit="g" icon={Beef} color="bg-blue-500" max={50} />
                  <NutritionBar label="Karbonhidrat" value={recipeMacrosPerServing.carbs} unit="g" icon={Wheat} color="bg-amber-500" max={250} />
                  <NutritionBar label="Yağ" value={recipeMacrosPerServing.fat} unit="g" icon={Droplets} color="bg-rose-500" max={80} />
                </div>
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
              <h4 className="text-lg font-black text-foreground mb-4 flex items-center gap-2"><ShoppingBag className="w-5 h-5 text-primary" /> Malzeme Listesi</h4>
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
  const { pantry, getMinPriceData, products } = useKilerContext();

  const activeProductId = swappedId || ing.productId;
  const activeProduct = getSafeProduct(products, activeProductId);
  const inPantry = pantry[activeProduct.id];

  const multiplier = Math.max(0.1, servingsCount / (baseServings || 1));
  const totalNeededAmount = getScaledAmount(ing, multiplier);
  const packagesToBuy = Math.max(1, Math.ceil(totalNeededAmount / activeProduct.baseAmount));
  const formattedNeeded = formatAmount(totalNeededAmount, ing.reqUnit);
  const { price } = getMinPriceData(activeProduct.id);

  return (
    <div onClick={() => onToggle(activeProduct.id)} className={cn('flex items-center gap-3 p-3 rounded-2xl shadow-sm border transition-all cursor-pointer active:scale-[0.99]', isSelected ? 'bg-card border-primary/20 shadow-md' : 'bg-secondary/50 border-gray-200 opacity-60 grayscale-[30%]')}>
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
      <div className="text-right">
        <div className={cn('font-black text-base transition-colors', isSelected ? 'text-primary' : 'text-slate-400')}>
          Toplam: {formatTRY(price * packagesToBuy)}
        </div>
        <div className="text-[10px] font-bold text-muted-foreground mt-0.5 text-right">
          Birim: {formatTRY(price)} / paket
        </div>
        <div className="text-[10px] font-bold text-muted-foreground uppercase mt-0.5 text-center bg-secondary rounded px-1">Alınacak: {packagesToBuy} Paket</div>
      </div>
    </div>
  );
}
