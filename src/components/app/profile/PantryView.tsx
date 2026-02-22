"use client";

import { useKilerContext } from '@/context/KilerContext';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Package, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { getSafeProduct } from '@/lib/data';
import { getImageUrl } from '@/lib/placeholder-images';

export const PantryView = ({ onBack }: { onBack: () => void }) => {
    const { products, pantry, togglePantry, setSelectedProduct } = useKilerContext();
    const router = useRouter();
    return (
        <div className="animate-in slide-in-from-right duration-300 p-5">
            <div className="flex items-center gap-3 mb-2">
                <Button onClick={onBack} size="icon" variant="outline" className="rounded-full h-8 w-8"><ChevronLeft className="w-5 h-5"/></Button>
                <h2 className="text-xl font-black text-foreground flex items-center gap-2"><Package className="w-6 h-6 text-primary"/> Erzak Dolabım</h2>
            </div>
             <p className="text-xs text-muted-foreground font-medium pl-11 mb-6">CepSepet, burada bulunan ürünleri tarif oluştururken veya sepete eklerken dikkate alır.</p>
            
            {Object.keys(pantry).length === 0 ? (
                 <div className="text-center py-16 flex flex-col items-center bg-card rounded-2xl border">
                    <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6"><Package className="w-10 h-10 text-primary/30"/></div>
                    <h3 className="text-lg font-black text-foreground">Erzak Dolabınız Boş</h3>
                    <p className="text-sm text-muted-foreground font-medium mt-1 mb-6 max-w-[200px]">Evdeki ürünlerinizi ekleyerek daha akıllı tarifler alın.</p>
                    <Button onClick={() => router.push('/')} variant="outline">Market'i Keşfet</Button>
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
                {Object.entries(pantry).map(([pId, data]) => {
                    const product = getSafeProduct(products, pId);
                    if (product.id === 'p_fallback') return null; // Do not render fallback product
                    return (
                    <div key={pId} className="relative group bg-card rounded-2xl border p-2 flex flex-col items-center text-center shadow-sm transition-all hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1">
                        <div className="absolute top-1 right-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button onClick={(e) => { e.stopPropagation(); togglePantry(pId); }} size="icon" variant="ghost" className="h-7 w-7 rounded-full bg-white/50 text-destructive hover:bg-white"><Trash2 className="w-4 h-4"/></Button>
                        </div>
                        <div onClick={() => setSelectedProduct(product)} className="w-full cursor-pointer">
                          <div className="w-full aspect-square flex items-center justify-center p-2 bg-secondary rounded-lg">
                              <Image src={getImageUrl(product.image)} alt={product.name} width={100} height={100} className="max-h-full w-auto object-contain mix-blend-multiply group-hover:scale-110 transition-transform" />
                          </div>
                          <p className="text-xs font-bold text-foreground leading-tight line-clamp-2 mt-2 h-8 w-full">{product.name}</p>
                          <p className="text-[9px] font-bold text-emerald-600 bg-emerald-50 inline-block px-1.5 py-0.5 rounded mt-1">{data.date}</p>
                        </div>
                    </div>
                    );
                })}
                </div>
            )}
        </div>
    );
};
