"use client";

import { History, Package, Heart, MapPin, ChevronRight } from 'lucide-react';

const ButtonDef = ({ icon: Icon, label, view }: { icon: React.ElementType, label: string, view: string }) => (
    <button onClick={() => (window as any).setProfileView(view)} className="w-full p-4 bg-card rounded-2xl shadow-sm border font-bold text-foreground flex justify-between items-center hover:border-primary/20 transition-colors active:scale-95">
        <span className="flex items-center gap-3"><Icon className="w-5 h-5 text-primary" /> {label}</span> <ChevronRight className="w-5 h-5 text-gray-400"/>
    </button>
);

export const ProfileButton = ({ setProfileView }: { setProfileView: (view: any) => void }) => {
    (window as any).setProfileView = setProfileView;
    return (
        <div className="w-full space-y-3">
            <ButtonDef icon={History} label="Sipariş Geçmişi" view="orders" />
            <ButtonDef icon={Package} label="Akıllı Kilerim" view="pantry" />
            <ButtonDef icon={Heart} label="Favorilerim" view="favorites" />
            <ButtonDef icon={MapPin} label="Adreslerim" view="addresses" />
        </div>
    );
};
