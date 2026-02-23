"use client";

import { History, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { getImageUrl } from '@/lib/placeholder-images';
import { formatTRY } from '@/lib/utils';

export const OrdersView = ({ onBack, orders, onShopClick }: { onBack: () => void, orders: any[], onShopClick: () => void }) => (
  <div className="animate-in slide-in-from-right duration-300 p-5 space-y-4">
    <div className="flex items-center gap-3 mb-6">
      <Button onClick={onBack} size="icon" variant="outline" className="rounded-full h-8 w-8"><ChevronLeft className="w-5 h-5"/></Button>
      <h2 className="text-xl font-black text-foreground">Sipariş Geçmişim</h2>
    </div>
    {orders.length === 0 ? (
      <div className="text-center py-16 flex flex-col items-center bg-card rounded-2xl border">
        <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6"><History className="w-10 h-10 text-primary/30"/></div>
        <h3 className="text-lg font-black text-foreground">Henüz Siparişiniz Yok</h3>
        <p className="text-sm text-muted-foreground font-medium mt-1 mb-6 max-w-[200px]">Marketten alışveriş yaparak başlayın.</p>
        <Button onClick={onShopClick} variant="outline">Market'e Git</Button>
      </div>
    ) : (
      orders.map(order => (
        <div key={order.id} className="bg-card rounded-2xl p-4 shadow-sm border">
          <div className="flex justify-between items-center border-b pb-3 mb-3">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase">{order.date}</p>
              <p className="text-sm font-black text-foreground">{order.id}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-black text-primary">{formatTRY(Number(order.total))}</p>
              <p className="text-[10px] font-bold text-muted-foreground">{order.markets.join(' & ')}</p>
            </div>
          </div>
          <div className="flex overflow-x-auto gap-2 no-scrollbar">
            {order.items.map((item: any, idx: number) => (
              <div key={idx} className="w-10 h-10 bg-secondary rounded-lg p-1 border flex-shrink-0 relative" title={`${item.quantity}x ${item.product.name}`}>
                <Image src={getImageUrl(item.product.image)} width={40} height={40} alt={item.product.name} className="w-full h-full object-contain mix-blend-multiply" />
                <span className="absolute -bottom-1 -right-1 bg-foreground text-background text-[8px] font-bold px-1 rounded">{item.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      ))
    )}
  </div>
);
