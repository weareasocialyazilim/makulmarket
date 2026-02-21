import MarketView from "@/components/app/MarketView";
import { PRODUCTS, MARKET_CATEGORIES } from "@/lib/data";

export default function MarketPage() {
  return (
    <div className="animate-in fade-in duration-500 flex flex-col md:flex-row h-full">
      <MarketView products={PRODUCTS} categories={MARKET_CATEGORIES} />
    </div>
  );
}
