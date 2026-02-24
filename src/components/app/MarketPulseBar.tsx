"use client";

import { useEffect, useState } from "react";
import { Activity } from "lucide-react";

const PULSE_MESSAGES = [
  "Canlı fiyatlar marketlere gore anlik guncellenir.",
  "Akilli Sepet ile butceyi koruyan urunler one cikarilir.",
  "Tarif ve market verileri birlikte analiz edilir.",
  "En iyi fiyat etiketi bolgesel verilere gore hesaplanir.",
];

export default function MarketPulseBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setIndex((prev) => (prev + 1) % PULSE_MESSAGES.length);
    }, 4200);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="h-9 px-4 bg-[#2f3b33] text-[#f7f6f2] flex items-center justify-center gap-2 text-[11px] sm:text-xs font-bold tracking-wide shadow-sm">
      <Activity className="w-3.5 h-3.5 text-[#ffb084] animate-pulse flex-shrink-0" />
      <span key={index} className="animate-pulse-slide-in truncate">
        {PULSE_MESSAGES[index]}
      </span>
    </div>
  );
}

