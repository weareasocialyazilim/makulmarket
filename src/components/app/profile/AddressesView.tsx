"use client";

import { useState } from 'react';
import { useKilerContext } from '@/context/KilerContext';
import { ChevronLeft, Trash2, Home, Briefcase, MapPin, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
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

export const AddressesView = ({ onBack, addresses, onAdd, onDelete }: { onBack: () => void, addresses: UserAddress[], onAdd: (address: Omit<UserAddress, 'id'>) => void, onDelete: (id: string) => void }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { selectAddress, selectedAddressId } = useKilerContext();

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
        <div className="text-center py-16 flex flex-col items-center bg-card rounded-2xl border">
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6"><MapPin className="w-10 h-10 text-primary/30"/></div>
            <h3 className="text-lg font-black text-foreground">Kayıtlı Adresiniz Yok</h3>
            <p className="text-sm text-muted-foreground font-medium mt-1 mb-6 max-w-[200px]">Teslimat adreslerinizi ekleyerek alışverişi hızlandırın.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map(address => (
            <div key={address.id} onClick={() => selectAddress(address.id)} className={cn("p-4 rounded-2xl border-2 flex items-center gap-4 cursor-pointer transition-colors active:scale-[0.98]", selectedAddressId === address.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/20")}>
              <div className={cn("w-10 h-10 flex-shrink-0 rounded-lg flex items-center justify-center", selectedAddressId === address.id ? "text-primary": "text-muted-foreground")}><AddressIcon icon={address.icon} className="w-6 h-6" /></div>
              <div className="flex-1">
                <p className="font-bold text-foreground">{address.name}</p>
                <p className="text-xs text-muted-foreground line-clamp-1">{address.fullAddress}</p>
              </div>
              <Button onClick={(e) => {e.stopPropagation(); onDelete(address.id)}} variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="w-4 h-4"/></Button>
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
                      <FormItem>
                        <FormControl>
                           <RadioGroupItem value="Home" className="sr-only" />
                        </FormControl>
                        <Label className={cn(
                            "p-3 rounded-lg border-2 cursor-pointer transition-colors flex items-center justify-center", 
                            field.value === 'Home' ? "border-primary text-primary bg-primary/5" : "hover:border-primary/20"
                        )}>
                            <Home className="h-5 w-5" />
                        </Label>
                      </FormItem>
                       <FormItem>
                        <FormControl>
                           <RadioGroupItem value="Briefcase" className="sr-only" />
                        </FormControl>
                        <Label className={cn(
                            "p-3 rounded-lg border-2 cursor-pointer transition-colors flex items-center justify-center", 
                            field.value === 'Briefcase' ? "border-primary text-primary bg-primary/5" : "hover:border-primary/20"
                        )}>
                            <Briefcase className="h-5 w-5" />
                        </Label>
                      </FormItem>
                      <FormItem>
                        <FormControl>
                           <RadioGroupItem value="MapPin" className="sr-only" />
                        </FormControl>
                        <Label className={cn(
                            "p-3 rounded-lg border-2 cursor-pointer transition-colors flex items-center justify-center", 
                            field.value === 'MapPin' ? "border-primary text-primary bg-primary/5" : "hover:border-primary/20"
                        )}>
                            <MapPin className="h-5 w-5" />
                        </Label>
                      </FormItem>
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
