"use client";

import { MapPin, TrendingDown } from "lucide-react";
import { useKiler } from "@/context/KilerContext";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function Header() {
  const { user } = useKiler();
  const router = useRouter();

  const handleLogoClick = () => {
    router.push('/');
  };

  return (
    <header className="z-30 bg-white/80 backdrop-blur-xl shadow-sm border-b border-gray-100/50 flex-shrink-0">
      <div className="flex items-center justify-between px-5 py-4 max-w-5xl mx-auto">
        <div 
          className="flex items-center gap-3 cursor-pointer hover:scale-[1.02] transition-transform select-none"
          onClick={handleLogoClick}
          aria-label="MarketApp anasayfa"
        >
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shadow-lg relative",
            "bg-gradient-to-br from-primary to-indigo-800 shadow-primary/30"
          )}>
            <TrendingDown className="w-6 h-6 text-primary-foreground" />
            <div className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-background"></span>
            </div>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-black text-foreground tracking-tighter leading-none">
              Market<span className="text-primary">App</span>
            </h1>
            <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest mt-0.5">
              Start-Up Edition
            </span>
          </div>
        </div>
        <div className="flex items-center bg-white/50 backdrop-blur-md rounded-full shadow-sm border border-gray-200/60 px-3 py-1.5 cursor-pointer hover:bg-secondary transition-colors select-none">
          <MapPin className="w-4 h-4 text-primary mr-1.5" />
          <span className="text-xs font-bold text-secondary-foreground truncate max-w-[100px]">
            {user ? 'Ev - Kadıköy' : 'Konum Seç'}
          </span>
        </div>
      </div>
    </header>
  );
}
