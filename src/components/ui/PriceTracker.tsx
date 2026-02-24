"use client";

import { useEffect, useState } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';

interface PriceUpdate {
  productId: string;
  currentPrice: number;
  change: {
    amount: number;
    percentage: number;
    trend: 'up' | 'down' | 'stable';
  };
}

interface PriceTrackerProps {
  productId: string;
  currentPrice: number;
}

export default function PriceTracker({ productId, currentPrice }: PriceTrackerProps) {
  const [livePrice, setLivePrice] = useState<number>(currentPrice);
  const [change, setChange] = useState<{ amount: number; percentage: number; trend: string } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    // Gerçek zamanlı fiyat güncellemesi
    const interval = setInterval(async () => {
      try {
        setIsUpdating(true);
        const response = await fetch(`/api/price-updates?productId=${productId}`);
        const data = await response.json();

        if (data.currentPrice !== livePrice) {
          setLivePrice(data.currentPrice);
          setChange(data.change);

          // Kısa süreliğine animasyon göster
          setTimeout(() => setChange(null), 3000);
        }
      } catch (error) {
        console.error('Fiyat güncelleme hatası:', error);
      } finally {
        setIsUpdating(false);
      }
    }, 30000); // 30 saniyede bir

    return () => clearInterval(interval);
  }, [productId, livePrice]);

  const formatPrice = (price: number) => price.toFixed(2);

  return (
    <div className="relative">
      <span className="text-lg font-black text-primary">
        {formatPrice(livePrice)}₺
      </span>

      {change && change.trend !== 'stable' && (
        <div className={`absolute -top-6 left-0 ${change.trend === 'down' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'} text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 animate-fade-in-up`}>
          {change.trend === 'down' ? (
            <TrendingDown className="w-3 h-3" />
          ) : (
            <TrendingUp className="w-3 h-3" />
          )}
          {change.trend === 'down' ? '-' : '+'}{change.percentage.toFixed(1)}%
        </div>
      )}

      {isUpdating && (
        <div className="absolute -right-6 top-0 w-2 h-2 bg-primary rounded-full animate-pulse"></div>
      )}
    </div>
  );
}
