"use client";
import { useMemo, useCallback } from 'react';
import type { CartItem, PriceMatrix, Market, ComparisonResult, SmartSplit, Product, MarketCategory } from './types';
import { MARKETS } from './data';

export const usePriceCalculations = (priceMatrix: PriceMatrix) => {
  const getMinPriceData = useCallback((productId: string) => {
    const marketPrices = priceMatrix[productId] || {};
    const entries = Object.entries(marketPrices);
    const prices = entries.map(([, m]) => m.price);
    if (prices.length === 0) return { price: 0, oldPrice: 0, market: undefined as string | undefined };
    const minPrice = Math.min(...prices);
    const bestMarketPair = entries.find(([, m]) => m.price === minPrice);
    const bestMarketEntry = bestMarketPair?.[1];
    const bestMarketId = bestMarketPair?.[0];
    const bestMarketName = MARKETS.find((m) => m.id === bestMarketId)?.name;
    return { price: minPrice, oldPrice: bestMarketEntry?.oldPrice || 0, market: bestMarketName };
  }, [priceMatrix]);

  return { getMinPriceData };
};

export const useCartOptimization = (cart: CartItem[], priceMatrix: PriceMatrix) => {
  const { comparisonResults, smartSplitOptimization, bestValidTotal } = useMemo(() => {
    if (!cart || cart.length === 0) return { comparisonResults: [], smartSplitOptimization: null, bestValidTotal: 0 };

    const singleResults: ComparisonResult[] = MARKETS.map(market => {
      let productsTotal = 0;
      let missingItemsList: Product[] = [];
      cart.forEach(cartItem => {
        const marketData = priceMatrix[cartItem.product.id]?.[market.id];
        if (marketData) {
          productsTotal += marketData.price * cartItem.quantity;
        } else {
          missingItemsList.push(cartItem.product);
        }
      });
      const grandTotal = Number((productsTotal + market.deliveryFee).toFixed(2));
      const canDeliverRaw = productsTotal >= market.minOrder;
      return { ...market, productsTotal, grandTotal, missingItems: missingItemsList.length, missingItemsList, canDeliver: canDeliverRaw && missingItemsList.length === 0 };
    }).sort((a, b) => {
      // Sort logic:
      // 1. Deliverable markets first
      // 2. Fewer missing items first
      // 3. Cheaper grand total first
      if (a.canDeliver !== b.canDeliver) return a.canDeliver ? -1 : 1;
      if (a.missingItems !== b.missingItems) return a.missingItems - b.missingItems;
      return a.grandTotal - b.grandTotal;
    });

    let bestSplit: SmartSplit | null = null;
    let minSplitTotal = Infinity;
    const bestValidSingle = singleResults.find(r => r.canDeliver);
    const baselineCost = bestValidSingle ? bestValidSingle.grandTotal : Infinity;

    const numMarkets = MARKETS.length;
    const totalCombinations = Math.pow(2, numMarkets);

    for (let i = 3; i < totalCombinations; i++) { // Combinations of 2 or more markets
      const comboMarkets = MARKETS.filter((_, index) => (i & (1 << index)));
      if (comboMarkets.length < 2) continue;

      let isComboPossible = true;
      let comboItemCost = 0;
      const marketSpend: Record<string, number> = {};
      const breakdown: Record<string, CartItem[]> = {};
      comboMarkets.forEach(m => { marketSpend[m.id] = 0; breakdown[m.id] = []; });

      for (const cartItem of cart) {
        let bestPriceForCombo = Infinity;
        let chosenMarketId: string | null = null;
        comboMarkets.forEach(m => {
          const price = priceMatrix[cartItem.product.id]?.[m.id]?.price;
          if (price !== undefined && price < bestPriceForCombo) { bestPriceForCombo = price; chosenMarketId = m.id; }
        });
        if (!chosenMarketId) {
          isComboPossible = false;
          break;
        }
        const itemTotal = bestPriceForCombo * cartItem.quantity;
        comboItemCost += itemTotal;
        marketSpend[chosenMarketId] += itemTotal;
        breakdown[chosenMarketId].push(cartItem);
      }

      if (!isComboPossible) continue;

      let comboDeliveryFees = 0;
      const finalMarketsUsed: Market[] = [];
      let isComboDeliverable = true;

      for (const m of comboMarkets) {
        if (marketSpend[m.id] > 0) {
          if (marketSpend[m.id] < m.minOrder) { isComboDeliverable = false; break; }
          comboDeliveryFees += m.deliveryFee;
          finalMarketsUsed.push(m);
        }
      }

      if (isComboDeliverable && finalMarketsUsed.length > 1) {
        const comboGrandTotal = Number((comboItemCost + comboDeliveryFees).toFixed(2));
        if (comboGrandTotal < minSplitTotal && comboGrandTotal < baselineCost) { // Show if any saving is made
          minSplitTotal = comboGrandTotal;
          bestSplit = { grandTotal: comboGrandTotal, savedAmount: Number((baselineCost - comboGrandTotal).toFixed(2)), markets: finalMarketsUsed, breakdown };
        }
      }
    }

    let finalBestTotal = 0;
    if (bestValidSingle) {
      finalBestTotal = bestValidSingle.grandTotal;
    }
    if (bestSplit) {
      finalBestTotal = bestSplit.grandTotal < finalBestTotal ? bestSplit.grandTotal : finalBestTotal;
    }

    return { comparisonResults: singleResults, smartSplitOptimization: bestSplit, bestValidTotal: finalBestTotal };
  }, [cart, priceMatrix]);

  return { comparisonResults, smartSplitOptimization, bestValidTotal };
};

export const useFilteredProducts = (products: Product[], searchQuery: string, activeCategory: string, sort: 'default' | 'price_asc' | 'price_desc', getMinPriceData: (id: string) => { price: number; oldPrice: number; market?: string }, categories: MarketCategory[]) => {
  return useMemo(() => {
    let result = products.filter(p => {
      const lowerQuery = searchQuery.toLocaleLowerCase('tr-TR').trim();
      const isSearching = lowerQuery.length > 0;

      const matchesSearch = !isSearching ||
        p.name.toLocaleLowerCase('tr-TR').includes(lowerQuery) ||
        p.category.toLocaleLowerCase('tr-TR').includes(lowerQuery);

      const categoryFromData = categories.find(c => c.name === p.category);
      // If searching, we show anything that matches search. If not, we filter by category.
      const matchesCategory = isSearching || activeCategory === 'all' || (categoryFromData && categoryFromData.id === activeCategory);

      return matchesSearch && matchesCategory;
    });

    if (sort === 'price_asc') {
      result.sort((a, b) => getMinPriceData(a.id).price - getMinPriceData(b.id).price);
    } else if (sort === 'price_desc') {
      result.sort((a, b) => getMinPriceData(b.id).price - getMinPriceData(a.id).price);
    }
    return result;
  }, [products, searchQuery, activeCategory, sort, getMinPriceData, categories]);
};
