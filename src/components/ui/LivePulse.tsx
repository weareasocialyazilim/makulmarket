"use client";

import { useEffect, useState } from 'react';
import { Activity, Flame, TrendingDown, Zap } from 'lucide-react';

const LIVE_MESSAGES = [
  "🔥 Ayşe, Şok'ta sütü 29.90 TL'ye aldı!",
  "📉 Sütaş Süt son 1 saatte %8 düştü!",
  "⚡ Mehmet, Carrefour'da peyniri stokladı!",
  "🚀 Bugün 127 kişi Migros'u tercih etti.",
  "🎯 En iyi fiyat: Şok - 29.90 TL"
];

export default function LivePulse() {
  const [currentMessage, setCurrentMessage] = useState(0);
  const [prices, setPrices] = useState<any[]>([]);

  useEffect(() => {
    // Canlı mesaj döngüsü
    const messageInterval = setInterval(() => {
      setCurrentMessage(prev => (prev + 1) % LIVE_MESSAGES.length);
    }, 5000);

    // Canlı fiyat güncellemesi
    const priceInterval = setInterval(async () => {
      try {
        const response = await fetch('/api/price-updates');
        const data = await response.json();
        setPrices(data.prices || []);
      } catch (error) {
        console.error('Canlı fiyat hatası:', error);
      }
    }, 30000);

    return () => {
      clearInterval(messageInterval);
      clearInterval(priceInterval);
    };
  }, []);

  // Düşen fiyatları bul
  const droppingPrices = prices.filter(p => p.change?.trend === 'down');
  const hottestDeal = droppingPrices.length > 0 ? droppingPrices[0] : null;

  return (
    <div className="bg-foreground text-background text-xs font-bold py-2 px-4 flex items-center justify-center gap-2 relative z-50 shadow-sm">
      <Activity className="w-3.5 h-3.5 text-accent animate-pulse" />

      {hottestDeal ? (
        <span className="animate-fade-in-up text-center truncate flex items-center gap-1">
          <Flame className="w-3 h-3 text-accent fill-accent" />
          {hottestDeal.productId.split('-')[0]} %{hottestDeal.change.percentage.toFixed(0)} düştü!
        </span>
      ) : (
        <span className="animate-fade-in-up text-center truncate">
          {LIVE_MESSAGES[currentMessage]}
        </span>
      )}
    </div>
  );
}
