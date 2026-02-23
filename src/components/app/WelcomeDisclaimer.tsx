"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sparkles, ShieldCheck, Repeat, ArrowRight, Zap } from "lucide-react";
import { getClientIdentityKey } from "@/lib/client-identity";

export function WelcomeDisclaimer() {
    const [isOpen, setIsOpen] = useState(false);
    const [storageKey, setStorageKey] = useState("makul_welcome_disclaimer_v2");

    useEffect(() => {
        let cancelled = false;
        let timer: ReturnType<typeof setTimeout> | null = null;

        const run = async () => {
            const identity = await getClientIdentityKey();
            if (cancelled) return;

            const key = `makul_welcome_disclaimer_v2::${identity}`;
            setStorageKey(key);
            const hasSeen = localStorage.getItem(key);
            if (!hasSeen) {
                timer = setTimeout(() => setIsOpen(true), 1500);
            }
        };

        run();

        return () => {
            cancelled = true;
            if (timer) clearTimeout(timer);
        };
    }, []);

    const handleClose = () => {
        setIsOpen(false);
        localStorage.setItem(storageKey, "true");
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="max-w-md p-0 gap-0 rounded-[32px] overflow-hidden border-none shadow-2xl">
                <div className="bg-gradient-to-br from-primary via-primary/90 to-blue-700 p-8 text-white relative overflow-hidden">
                    <div className="absolute -right-8 -top-8 opacity-10 transform rotate-12">
                        <Sparkles className="w-48 h-48" />
                    </div>
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4 border border-white/30">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        <h2 className="text-3xl font-black leading-tight mb-2 tracking-tight">Akıllı Alışverişe<br />Hoş Geldin!</h2>
                        <p className="text-white/80 font-medium">Makul Market, senin için en kârlı yolu bulan kişisel alışveriş asistanındır.</p>
                    </div>
                </div>

                <div className="p-8 bg-card space-y-6">
                    <div className="space-y-4">
                        <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary">
                                <Repeat className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-black text-foreground text-sm">Akıllı Muadil Önerileri</h4>
                                <p className="text-xs text-muted-foreground font-medium leading-relaxed">Aradığın ürün markette yoksa veya pahalıysa, sana en uygun alternatifi anında öneririz.</p>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0 text-blue-600">
                                <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-black text-foreground text-sm">Şeffaf Fiyat Politikası</h4>
                                <p className="text-xs text-muted-foreground font-medium leading-relaxed">Fiyatlar marketlerden anlık alınır. Kampanya ve stok durumlarını sepet transferi sonrası market sayfasında teyit etmeyi unutma.</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-muted/50 rounded-2xl p-4 border border-border/50 text-center">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Motivasyonumuz</p>
                        <p className="text-xs font-bold text-secondary-foreground italic">"Senin için daha kârlı, daha avantajlı ve en MAKUL alışveriş."</p>
                    </div>

                    <Button onClick={handleClose} className="w-full h-14 rounded-2xl font-black text-base shadow-xl shadow-primary/30 group">
                        Hadi Başlayalım <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
