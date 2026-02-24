"use client";

import { useState } from 'react';
import { useKilerContext } from '@/context/KilerContext';
import { MailCheck, User, Gift, Trophy, LogOut, Loader2, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { OrdersView } from './profile/OrdersView';
import { PantryView } from './profile/PantryView';
import { FavoritesView } from './profile/FavoritesView';
import { AddressesView } from './profile/AddressesView';
import { ProfileButton } from './profile/ProfileButton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SignUpForm } from '../auth/SignUpForm';
import { LoginForm } from '../auth/LoginForm';
import Link from 'next/link';

export default function ProfileView() {
  const { user, userProfile, isUserLoading, pendingVerificationEmail, signOut, chefScore, orders, addresses, addAddress, deleteAddress } = useKilerContext();
  const [profileView, setProfileView] = useState<'main' | 'orders' | 'pantry' | 'favorites' | 'addresses'>('main');

  let userLevel = 1, levelTitle = 'Çırak Şef', nextTarget = 200;
  if (chefScore >= 1000) { userLevel = 4; levelTitle = 'Efsanevi Şef'; nextTarget = chefScore; }
  else if (chefScore >= 500) { userLevel = 3; levelTitle = 'Master Şef'; nextTarget = 1000; }
  else if (chefScore >= 200) { userLevel = 2; levelTitle = 'Usta Şef'; nextTarget = 500; }
  const progressPercent = chefScore >= nextTarget ? 100 : (chefScore / nextTarget) * 100;

  if (isUserLoading) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="mt-4 text-muted-foreground font-medium">Yükleniyor...</p>
      </div>
    )
  }

  if (user && userProfile) {
    switch (profileView) {
      case 'orders':
        return <OrdersView onBack={() => setProfileView('main')} orders={orders} onShopClick={() => setProfileView('main')} />;
      case 'pantry':
        return <PantryView onBack={() => setProfileView('main')} />;
      case 'favorites':
        return <FavoritesView onBack={() => setProfileView('main')} />;
      case 'addresses':
        return <AddressesView onBack={() => setProfileView('main')} addresses={addresses} onAdd={addAddress} onDelete={deleteAddress} />;
      default:
      // fall through to main view
    }
  }

  return (
    <div className="p-6 flex flex-col items-center">
      {!user && !pendingVerificationEmail ? (
        <div className="w-full max-w-sm flex flex-col items-center text-center py-10 rounded-3xl border border-primary/20 bg-white/75 backdrop-blur-md shadow-sm">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Giriş Yap</TabsTrigger>
              <TabsTrigger value="signup">Hesap Oluştur</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <LoginForm />
            </TabsContent>
            <TabsContent value="signup">
              <SignUpForm />
            </TabsContent>
          </Tabs>
        </div>
      ) : !user && pendingVerificationEmail ? (
        <div className="w-full max-w-sm flex flex-col items-center text-center py-10 rounded-3xl border border-primary/20 bg-white/75 backdrop-blur-md shadow-sm">
          <div className="w-full rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-blue-100 flex items-center justify-center">
              <MailCheck className="w-7 h-7 text-blue-700" />
            </div>
            <h3 className="text-lg font-black text-blue-900">Hesabınız Onay Bekliyor</h3>
            <p className="text-sm text-blue-900/80 font-medium mt-2">
              Doğrulama e-postası <b>{pendingVerificationEmail}</b> adresine gönderildi.
            </p>
            <p className="text-xs text-blue-800/80 mt-2">
              Onay tamamlanana kadar platformu kullanabilirsiniz.
            </p>
          </div>
        </div>
      ) : user && userProfile ? (
        <div className="w-full max-w-sm flex flex-col items-center rounded-3xl border border-primary/20 bg-white/75 backdrop-blur-md shadow-sm p-5">
          <div className="w-24 h-24 bg-gradient-to-tr from-primary/10 to-accent/10 rounded-full flex items-center justify-center mb-4 shadow-md border-4 border-white relative">
            <User className="w-10 h-10 text-primary" />
            <div className="absolute -bottom-2 -right-2 bg-accent text-accent-foreground text-[10px] font-black px-2 py-1 rounded-lg border-2 border-white shadow-sm flex items-center gap-1"><Trophy className="w-3 h-3" /> {levelTitle}</div>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-foreground">{userProfile.first_name} {userProfile.last_name}</h2>
          <p className="text-muted-foreground font-medium mt-1">{userProfile.email}</p>
          {userProfile.phone_number && <p className="text-muted-foreground font-medium flex items-center gap-2 mt-1 mb-6"><Phone className="w-3 h-3" />{userProfile.phone_number}</p>}

          <div className="w-full bg-gradient-to-br from-amber-100 to-orange-50 border border-amber-200 rounded-2xl p-4 mb-6 shadow-sm relative overflow-hidden">
            <div className="absolute right-0 top-0 opacity-10 transform translate-x-2 -translate-y-2 pointer-events-none"><Gift className="w-24 h-24 text-orange-500" /></div>
            <div className="relative z-10">
              <h4 className="text-sm font-black text-orange-900 flex items-center gap-1.5 mb-2"><Gift className="w-4 h-4" /> Ödüllerim</h4>
              <Progress value={progressPercent} className="h-2 mb-3" />
              <p className="text-[10px] font-bold text-orange-800">Sonraki seviye için {Math.max(0, nextTarget - chefScore)} XP daha toplayın!</p>
            </div>
          </div>

          <ProfileButton setProfileView={setProfileView} />

          <Button onClick={signOut} variant="ghost" className="mt-8 w-full py-4 h-auto bg-destructive/10 text-destructive rounded-2xl font-black text-sm border border-destructive/20 hover:bg-destructive/20 hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2" /> Çıkış Yap
          </Button>

          <div className="w-full mt-8 pt-6 border-t">
            <p className="text-center text-xs text-muted-foreground">
              <Link href="/gizlilik-politikasi" className="underline hover:text-primary">Gizlilik Politikası</Link> • <Link href="/uyelik-sozlesmesi" className="underline hover:text-primary">Üyelik Sözleşmesi</Link> • <Link href="/cerez-politikasi" className="underline hover:text-primary">Çerez Politikası</Link>
            </p>
          </div>
        </div>
      ) : (
        <div className="p-6 flex flex-col items-center justify-center min-h-[50vh]">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="mt-4 text-muted-foreground font-medium">Profiliniz yükleniyor...</p>
        </div>
      )}
    </div>
  );
}
