"use client";

import MarketView from "@/components/app/MarketView";
import { PRODUCTS, MARKET_CATEGORIES } from "@/lib/data";

export default function MarketPage() {
  return <MarketView products={PRODUCTS} categories={MARKET_CATEGORIES} />;
}
