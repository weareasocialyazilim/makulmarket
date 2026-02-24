"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Store, ChefHat, ClipboardList, User } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BottomNav() {
  const pathname = usePathname();

  const tabs = [
    { name: 'Market', href: '/', icon: Store },
    { name: 'Tarifler', href: '/tarifler', icon: ChefHat },
    { name: 'Plan', href: '/planlayici', icon: ClipboardList },
    { name: 'Profil', href: '/profil', icon: User },
  ];

  return (
    <nav className="absolute bottom-0 left-0 right-0 z-50 flex justify-center px-4 pb-safe pointer-events-none md:hidden">
      <div className="w-full max-w-md bg-card/70 backdrop-blur-2xl border rounded-full shadow-2xl shadow-primary/10 pointer-events-auto">
        <div className="flex justify-around items-center h-16 px-2 select-none">
          {tabs.map((tab) => {
            const isActive = pathname === tab.href || (tab.href !== '/' && pathname.startsWith(tab.href));
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  'relative flex flex-col items-center justify-center w-full h-full transition-colors duration-300 active:scale-95 group rounded-full',
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-primary'
                )}
              >
                <span className={cn(
                  "absolute top-1.5 h-0.5 w-8 bg-primary rounded-b-full transition-opacity duration-300",
                  isActive ? "opacity-100 animate-in fade-in-0 zoom-in-50" : "opacity-0"
                )} />
                <tab.icon
                  className={cn('w-6 h-6 mb-0.5 transition-transform duration-300', isActive ? 'scale-110' : 'group-hover:scale-105')}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className="text-[10px] font-black tracking-wide">{tab.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
