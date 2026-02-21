"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useKiler } from '@/context/KilerContext';
import Image from 'next/image';
import { Lock, User, Gift, Trophy, History, Package, Heart, LogOut, ChevronRight, ChevronLeft, Trash2, Home, Briefcase, MapPin, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { getSafeProduct } from '@/lib/data';
import { getImageUrl } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { UserAddress } from '@/lib/types';
import { AddressIcon } from '@/components/app/AddressIcon';

const AddressSchema = z.object({
  name: z.string().min(2, { message: "Adres adı en az 2 karakter olmalıdır." }),
  fullAddress: z.string().min(10, { message: "Tam adres en az 10 karakter olmalıdır." }),
  icon: z.enum(['Home', 'Briefcase', 'MapPin'], { required_error: "Lütfen bir ikon seçin." }),
});

export default function ProfileView() {
  const { user, login, logout, chefScore, orders, pantry, favorites, addresses, selectAddress, addAddress, deleteAddress } = useKiler();
  const router = useRouter();
  const [profileView, setProfileView] = useState<'main' | 'orders' | 'pantry' | 'favorites' | 'addresses'>('main');

  let userLevel = 1, levelTitle = 'Çırak Şef', nextTarget = 200;
  if (chefScore >= 1000) { userLevel = 4; levelTitle = 'Efsanevi Şef'; nextTarget = chefScore; }
  else if (chefScore >= 500) { userLevel = 3; levelTitle = 'Master Şef'; nextTarget = 1000; }
  else if (chefScore >= 200) { userLevel = 2; levelTitle = 'Usta Şef'; nextTarget = 500; }
  const progressPercent = chefScore >= nextTarget ? 100 : (chefScore / nextTarget) * 100;
  
  if (profileView === 'orders' && user) {
    return <OrdersView onBack={() => setProfileView('main')} orders={orders} onShopClick={() => { router.push('/'); setProfileView('main'); }} />;
  }
  if (profileView === 'pantry' && user) {
    return <PantryView onBack={() => setProfileView('main')} />;
  }
  if (profileView === 'favorites' && user) {
    return <FavoritesView onBack={() => setProfileView('main')} />;
  }
  if (profileView === 'addresses' && user) {
    return <AddressesView onBack={() => setProfileView('main')} addresses={addresses} onAdd={addAddress} onDelete={deleteAddress} />;
  }

  return (
    <div className="animate-in fade-in slide-in-from-left duration-300 p-6 flex flex-col items-center">
      {!user ? (
        <div className="w-full max-w-sm flex flex-col items-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 shadow-inner"><Lock className="w-10 h-10 text-primary" /></div>
          <h2 className="text-2xl font-black text-foreground mb-2">Giriş Yapın</h2>
          <p className="text-muted-foreground text-sm text-center mb-8">Kiler, adresler, sipariş geçmişi ve favoriler için giriş yapmalısınız.</p>
          <Button onClick={login} className="w-full py-4 h-auto bg-primary text-primary-foreground rounded-2xl font-black shadow-xl shadow-primary/20 text-lg">Tek Tıkla Giriş Yap</Button>
        </div>
      ) : (
        <div className="w-full max-w-sm flex flex-col items-center">
          <div className="w-24 h-24 bg-gradient-to-tr from-primary/10 to-accent/10 rounded-full flex items-center justify-center mb-4 shadow-md border-4 border-white relative">
            <User className="w-10 h-10 text-primary" />
            <div className="absolute -bottom-2 -right-2 bg-accent text-accent-foreground text-[10px] font-black px-2 py-1 rounded-lg border-2 border-white shadow-sm flex items-center gap-1"><Trophy className="w-3 h-3"/> {levelTitle}</div>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-foreground">{user.name}</h2>
          <p className="text-muted-foreground font-medium mt-1 mb-6">{user.email}</p>

          <div className="w-full bg-gradient-to-br from-amber-100 to-orange-50 border border-amber-200 rounded-2xl p-4 mb-6 shadow-sm relative overflow-hidden">
            <div className="absolute right-0 top-0 opacity-10 transform translate-x-2 -translate-y-2 pointer-events-none"><Gift className="w-24 h-24 text-orange-500"/></div>
            <div className="relative z-10">
              <h4 className="text-sm font-black text-orange-900 flex items-center gap-1.5 mb-2"><Gift className="w-4 h-4"/> Ödüllerim</h4>
              <Progress value={progressPercent} className="h-2 mb-3" />
              <p className="text-[10px] font-bold text-orange-800">Sonraki seviye için {Math.max(0, nextTarget - chefScore)} XP daha toplayın!</p>
            </div>
          </div>
          
          <div className="w-full space-y-3">
            <ProfileButton icon={History} label="Sipariş Geçmişi" onClick={() => setProfileView('orders')} />
            <ProfileButton icon={Package} label="Akıllı Kilerim" onClick={() => setProfileView('pantry')} />
            <ProfileButton icon={Heart} label="Favorilerim" onClick={() => setProfileView('favorites')} />
            <ProfileButton icon={MapPin} label="Adreslerim" onClick={() => setProfileView('addresses')} />
          </div>
          
          <Button onClick={logout} variant="ghost" className="mt-8 w-full py-4 h-auto bg-destructive/10 text-destructive rounded-2xl font-black text-sm border border-destructive/20 hover:bg-destructive/20 hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2"/> Çıkış Yap
          </Button>
        </div>
      )}
    </div>
  );
}

const ProfileButton = ({ icon: Icon, label, onClick }: { icon: React.ElementType, label: string, onClick: () => void }) => (
  <button onClick={onClick} className="w-full p-4 bg-card rounded-2xl shadow-sm border font-bold text-foreground flex justify-between items-center hover:border-primary/20 transition-colors active:scale-95">
    <span className="flex items-center gap-3"><Icon className="w-5 h-5 text-primary" /> {label}</span> <ChevronRight className="w-5 h-5 text-gray-400"/>
  </button>
);

const OrdersView = ({ onBack, orders, onShopClick }: { onBack: () => void, orders: any[], onShopClick: () => void }) => (
  <div className="animate-in slide-in-from-right duration-300 p-5 space-y-4">
    <div className="flex items-center gap-3 mb-6"><Button onClick={onBack} size="icon" variant="outline" className="rounded-full h-8 w-8"><ChevronLeft className="w-5 h-5"/></Button><h2 className="text-xl font-black text-foreground">Sipariş Geçmişim</h2></div>
    {orders.length === 0 ? (
      <div className="text-center py-10 opacity-60"><History className="w-12 h-12 mx-auto mb-3 text-slate-400" /><p className="font-bold text-slate-500 mb-4">Henüz siparişiniz bulunmuyor.</p><Button onClick={onShopClick} variant="outline">Market'e Git</Button></div>
    ) : (
      orders.map(order => (
        <div key={order.id} className="bg-card rounded-2xl p-4 shadow-sm border">
          <div className="flex justify-between items-center border-b pb-3 mb-3">
            <div><p className="text-[10px] font-bold text-muted-foreground uppercase">{order.date}</p><p className="text-sm font-black text-foreground">{order.id}</p></div>
            <div className="text-right"><p className="text-lg font-black text-primary">₺{Number(order.total).toFixed(2)}</p><p className="text-[10px] font-bold text-muted-foreground">{order.markets.join(' & ')}</p></div>
          </div>
          <div className="flex overflow-x-auto gap-2 no-scrollbar">
            {order.items.map((item: any, idx: number) => (
              <div key={idx} className="w-10 h-10 bg-secondary rounded-lg p-1 border flex-shrink-0 relative">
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

const PantryView = ({ onBack }: { onBack: () => void }) => {
    const { pantry, togglePantry, setSelectedProduct } = useKiler();
    const router = useRouter();
    return (
        <div className="animate-in slide-in-from-right duration-300 p-5">
            <div className="flex items-center gap-3 mb-2">
                <Button onClick={onBack} size="icon" variant="outline" className="rounded-full h-8 w-8"><ChevronLeft className="w-5 h-5"/></Button>
                <h2 className="text-xl font-black text-foreground flex items-center gap-2"><Package className="w-6 h-6 text-primary"/> Akıllı Kilerim</h2>
            </div>
             <p className="text-xs text-muted-foreground font-medium pl-11 mb-6">MarketApp, burada bulunan ürünleri tarif oluştururken veya sepete eklerken dikkate alır.</p>
            
            {Object.keys(pantry).length === 0 ? (
                 <div className="text-center py-16 flex flex-col items-center">
                    <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6"><Package className="w-10 h-10 text-primary/30"/></div>
                    <h3 className="text-lg font-black text-foreground">Kileriniz Boş</h3>
                    <p className="text-sm text-muted-foreground font-medium mt-1 mb-6 max-w-[200px]">Evdeki ürünlerinizi ekleyerek daha akıllı tarifler alın.</p>
                    <Button onClick={() => router.push('/')} variant="outline">Market'i Keşfet</Button>
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
                {Object.entries(pantry).map(([pId, data]) => {
                    const product = getSafeProduct(pId);
                    return (
                    <div key={pId} className="relative group bg-card rounded-2xl border p-2 flex flex-col items-center text-center shadow-sm transition-all hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 cursor-pointer" onClick={() => setSelectedProduct(product)}>
                        <Button onClick={(e) => { e.stopPropagation(); togglePantry(pId); }} size="icon" variant="ghost" className="absolute top-1 right-1 h-7 w-7 rounded-full text-destructive/50 group-hover:text-destructive z-10 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4"/></Button>
                        <div className="w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center p-2">
                            <Image src={getImageUrl(product.image)} alt={product.name} width={100} height={100} className="max-h-full w-auto object-contain mix-blend-multiply group-hover:scale-110 transition-transform" />
                        </div>
                        <p className="text-xs font-bold text-foreground leading-tight line-clamp-2 h-8 w-full">{product.name}</p>
                        <p className="text-[9px] font-bold text-emerald-600 bg-emerald-50 inline-block px-1.5 py-0.5 rounded mt-1">{data.date}</p>
                    </div>
                    );
                })}
                </div>
            )}
        </div>
    );
};

const FavoritesView = ({ onBack }: { onBack: () => void }) => {
    const { favorites, toggleFavorite, setSelectedProduct, getMinPriceData } = useKiler();
    const router = useRouter();

    return (
        <div className="animate-in slide-in-from-right duration-300 p-5">
            <div className="flex items-center gap-3 mb-6"><Button onClick={onBack} size="icon" variant="outline" className="rounded-full h-8 w-8"><ChevronLeft className="w-5 h-5"/></Button><h2 className="text-xl font-black text-foreground flex items-center gap-2"><Heart className="w-6 h-6 text-destructive fill-destructive"/> Favorilerim</h2></div>
            {favorites.length === 0 ? (
                <div className="text-center py-16 flex flex-col items-center">
                    <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mb-6"><Heart className="w-10 h-10 text-destructive/30"/></div>
                    <h3 className="text-lg font-black text-foreground">Favoriniz Yok</h3>
                    <p className="text-sm text-muted-foreground font-medium mt-1 mb-6 max-w-[200px]">Ürünleri favorilere ekleyerek kolayca bulun.</p>
                    <Button onClick={() => router.push('/')} variant="outline">Market'i Keşfet</Button>
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
                {favorites.map(pId => {
                    const product = getSafeProduct(pId);
                    const { price } = getMinPriceData(product.id);
                    return (
                        <div key={pId} className="relative group bg-card rounded-2xl border p-2 flex flex-col items-center text-center shadow-sm transition-all hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 cursor-pointer" onClick={() => setSelectedProduct(product)}>
                            <Button onClick={(e) => { e.stopPropagation(); toggleFavorite(pId); }} size="icon" variant="ghost" className="absolute top-1 right-1 h-7 w-7 rounded-full text-destructive/50 group-hover:text-destructive z-10 opacity-70 group-hover:opacity-100 transition-opacity"><Heart className="w-5 h-5 fill-current"/></Button>
                            <div className="w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center p-2">
                                <Image src={getImageUrl(product.image)} alt={product.name} width={100} height={100} className="max-h-full w-auto object-contain mix-blend-multiply group-hover:scale-110 transition-transform"/>
                            </div>
                            <p className="text-xs font-bold text-foreground leading-tight line-clamp-2 h-8 w-full">{product.name}</p>
                            <p className="text-primary font-black text-base mt-1">₺{price.toFixed(2)}</p>
                        </div>
                    );
                })}
                </div>
            )}
        </div>
    );
};

const AddressesView = ({ onBack, addresses, onAdd, onDelete }: { onBack: () => void, addresses: UserAddress[], onAdd: (address: Omit<UserAddress, 'id'>) => void, onDelete: (id: string) => void }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { selectAddress, selectedAddressId } = useKiler();

  const form = useForm<z.infer<typeof AddressSchema>>({
    resolver: zodResolver(AddressSchema),
    defaultValues: { name: "", fullAddress: "", icon: "Home" },
  });

  function onSubmit(values: z.infer<typeof AddressSchema>) {
    onAdd(values);
    setIsFormOpen(false);
    form.reset();
  }
  
  return (
    <div className="animate-in slide-in-from-right duration-300 p-5">
      <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
              <Button onClick={onBack} size="icon" variant="outline" className="rounded-full h-8 w-8"><ChevronLeft className="w-5 h-5"/></Button>
              <h2 className="text-xl font-black text-foreground flex items-center gap-2"><MapPin className="w-6 h-6 text-primary"/> Adreslerim</h2>
          </div>
          <Button onClick={() => setIsFormOpen(true)} className="rounded-full h-8"><Plus className="w-4 h-4 mr-1"/> Ekle</Button>
      </div>
      
      {addresses.length === 0 ? (
        <div className="text-center py-16 flex flex-col items-center">
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6"><MapPin className="w-10 h-10 text-primary/30"/></div>
            <h3 className="text-lg font-black text-foreground">Kayıtlı Adresiniz Yok</h3>
            <p className="text-sm text-muted-foreground font-medium mt-1 mb-6 max-w-[200px]">Teslimat adreslerinizi ekleyerek alışverişi hızlandırın.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map(address => (
            <div key={address.id} onClick={() => selectAddress(address.id)} className={cn("p-4 rounded-2xl border-2 flex items-center gap-4 cursor-pointer transition-colors", selectedAddressId === address.id ? "border-primary bg-primary/5" : "border-border bg-card")}>
              <div className={cn("w-10 h-10 flex-shrink-0 rounded-lg flex items-center justify-center", selectedAddressId === address.id ? "text-primary": "text-muted-foreground")}><AddressIcon icon={address.icon} className="w-6 h-6" /></div>
              <div className="flex-1">
                <p className="font-bold text-foreground">{address.name}</p>
                <p className="text-xs text-muted-foreground">{address.fullAddress}</p>
              </div>
              <Button onClick={(e) => {e.stopPropagation(); onDelete(address.id)}} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="w-4 h-4"/></Button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni Adres Ekle</DialogTitle>
            <DialogDescription>Teslimat adresinizi girin.</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Adres Başlığı (Örn: Ev, İş)</FormLabel>
                  <FormControl><Input placeholder="Ev" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="fullAddress" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tam Adres</FormLabel>
                  <FormControl><Input placeholder="Caferağa Mah. No:1 D:2, Kadıköy" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="icon" render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>İkon</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex gap-4"
                    >
                      <Label className={cn("p-3 rounded-lg border-2 cursor-pointer transition-colors", field.value === 'Home' ? "border-primary text-primary bg-primary/5" : "hover:border-primary/20")}>
                        <RadioGroupItem value="Home" className="hidden" />
                        <Home className="h-5 w-5" />
                      </Label>
                      <Label className={cn("p-3 rounded-lg border-2 cursor-pointer transition-colors", field.value === 'Briefcase' ? "border-primary text-primary bg-primary/5" : "hover:border-primary/20")}>
                        <RadioGroupItem value="Briefcase" className="hidden" />
                        <Briefcase className="h-5 w-5" />
                      </Label>
                      <Label className={cn("p-3 rounded-lg border-2 cursor-pointer transition-colors", field.value === 'MapPin' ? "border-primary text-primary bg-primary/5" : "hover:border-primary/20")}>
                        <RadioGroupItem value="MapPin" className="hidden" />
                        <MapPin className="h-5 w-5" />
                      </Label>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <DialogFooter>
                <Button type="submit">Adresi Kaydet</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
