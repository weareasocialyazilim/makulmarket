"use client";
import { useMemo, useCallback } from 'react';
import { useKiler } from '@/context/KilerContext';
import type { CartItem, PriceMatrix, Market, ComparisonResult, SmartSplit, Product } from './types';
import { MARKETS } from './data';

export const usePriceCalculations = () => {
  const { priceMatrix } = useKiler();
  
  const getMinPriceData = useCallback((productId: string) => {
    const marketPrices = priceMatrix[productId] || {};
    const prices = Object.values(marketPrices).map(m => m.price);
    if (prices.length === 0) return { price: 0, oldPrice: 0 };
    const minPrice = Math.min(...prices);
    const bestMarketEntry = Object.values(marketPrices).find(m => m.price === minPrice);
    return { price: minPrice, oldPrice: bestMarketEntry?.oldPrice || 0 };
  }, [priceMatrix]);

  return { getMinPriceData };
};

export const useCartOptimization = (cart: CartItem[], priceMatrix: PriceMatrix) => {
  const { comparisonResults, smartSplitOptimization, bestValidTotal } = useMemo(() => {
    if (cart.length === 0) return { comparisonResults: [], smartSplitOptimization: null, bestValidTotal: 0 };

    const singleResults: ComparisonResult[] = MARKETS.map(market => {
      let productsTotal = 0;
      let missingItemsList: string[] = [];
      cart.forEach(cartItem => {
        const marketData = priceMatrix[cartItem.product.id]?.[market.id];
        if (marketData) {
          productsTotal += marketData.price * cartItem.quantity;
        } else {
          missingItemsList.push(cartItem.product.name);
        }
      });
      const grandTotal = Number((productsTotal + market.deliveryFee).toFixed(2));
      const canDeliver = productsTotal >= market.minOrder && missingItemsList.length === 0;
      return { ...market, productsTotal, grandTotal, missingItems: missingItemsList.length, missingItemsList, canDeliver };
    }).sort((a, b) => {
      if (a.missingItems !== b.missingItems) return a.missingItems - b.missingItems;
      return a.grandTotal - b.grandTotal;
    });

    let bestSplit: SmartSplit | null = null;
    let minSplitTotal = Infinity;
    const bestValidSingle = singleResults.find(r => r.canDeliver);
    const baselineCost = bestValidSingle ? bestValidSingle.grandTotal : Infinity;

    const numMarkets = MARKETS.length;
    const totalCombinations = Math.pow(2, numMarkets);

    for (let i = 3; i < totalCombinations; i++) {
      const comboMarkets = MARKETS.filter((_, index) => (i & (1 << index)));
      if (comboMarkets.length < 2) continue;

      let isComboValid = true;
      let comboItemCost = 0;
      const marketSpend: Record<string, number> = {};
      const breakdown: Record<string, CartItem[]> = {};
      comboMarkets.forEach(m => { marketSpend[m.id] = 0; breakdown[m.id] = []; });

      cart.forEach(cartItem => {
        let bestPriceForCombo = Infinity;
        let chosenMarketId: string | null = null;
        comboMarkets.forEach(m => {
          const price = priceMatrix[cartItem.product.id]?.[m.id]?.price;
          if (price && price < bestPriceForCombo) { bestPriceForCombo = price; chosenMarketId = m.id; }
        });
        if (!chosenMarketId) {
          isComboValid = false;
        } else {
          const itemTotal = bestPriceForCombo * cartItem.quantity;
          comboItemCost += itemTotal;
          marketSpend[chosenMarketId] += itemTotal;
          breakdown[chosenMarketId].push(cartItem);
        }
      });

      if (!isComboValid) continue;

      let comboDeliveryFees = 0;
      const finalMarketsUsed: Market[] = [];

      for (const m of comboMarkets) {
        if (marketSpend[m.id] > 0) {
          if (marketSpend[m.id] < m.minOrder) { isComboValid = false; break; }
          comboDeliveryFees += m.deliveryFee;
          finalMarketsUsed.push(m);
        }
      }

      if (isComboValid && finalMarketsUsed.length > 1) {
        const comboGrandTotal = Number((comboItemCost + comboDeliveryFees).toFixed(2));
        if (comboGrandTotal < minSplitTotal && comboGrandTotal <= (baselineCost - 2)) {
          minSplitTotal = comboGrandTotal;
          bestSplit = { grandTotal: comboGrandTotal, savedAmount: Number((baselineCost - comboGrandTotal).toFixed(2)), markets: finalMarketsUsed, breakdown };
        }
      }
    }

    let finalBestTotal = 0;
    if (bestSplit) {
      finalBestTotal = bestSplit.grandTotal;
    } else if (bestValidSingle) {
      finalBestTotal = bestValidSingle.grandTotal;
    }

    return { comparisonResults: singleResults, smartSplitOptimization: bestSplit, bestValidTotal: finalBestTotal };
  }, [cart, priceMatrix]);
  
  return { comparisonResults, smartSplitOptimization, bestValidTotal };
};

export const useFilteredProducts = (products: Product[], searchQuery: string, activeCategory: string, sort: 'default' | 'price_asc' | 'price_desc', getMinPriceData: (id: string) => { price: number; oldPrice: number }) => {
  return useMemo(() => {
    let result = products.filter(p => {
      const lowerQuery = searchQuery.toLocaleLowerCase('tr-TR');
      const matchesSearch = p.name.toLocaleLowerCase('tr-TR').includes(lowerQuery) || p.category.toLocaleLowerCase('tr-TR').includes(lowerQuery);
      
      const categoryFromProducts = MARKET_CATEGORIES.find(c => c.name === p.category)
      const matchesCategory = activeCategory === 'all' || (categoryFromProducts && categoryFromProducts.id === activeCategory);

      return matchesSearch && matchesCategory;
    });

    if (sort === 'price_asc') {
      result.sort((a, b) => getMinPriceData(a.id).price - getMinPriceData(b.id).price);
    } else if (sort === 'price_desc') {
      result.sort((a, b) => getMinPriceData(b.id).price - getMinPriceData(a.id).price);
    }
    return result;
  }, [products, searchQuery, activeCategory, sort, getMinPriceData]);
};


const MARKET_CATEGORIES = [
  { id: 'all', name: 'Tüm Ürünler', icon: '🌟' },
  { id: 'c1', name: 'Süt & Kahvaltılık', icon: '🥚' },
  { id: 'c2', name: 'Meyve & Sebze', icon: '🍎' },
  { id: 'c3', name: 'Temel Gıda', icon: '🧂' },
  { id: 'c4', name: 'Et & Tavuk', icon: '🥩' },
  { id: 'c5', name: 'Atıştırmalık', icon: '🍫' },
];
