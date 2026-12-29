'use client';

import { Page as Frame } from '@/components/makul/Page';
import { useState } from 'react';
import { AddressesView } from '@/components/app/profile/AddressesView';
import { LoginForm } from '@/components/auth/LoginForm';
import { SignUpForm } from '@/components/auth/SignUpForm';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { initialState } from '@/lib/makul/state';
import { AllergenPicker } from './Allergens';
import { useMakul } from './MakulProvider';

export function AccountView() {
  const { update, notify } = useMakul();
  return (
    <Frame>
      <h1>Hesabım</h1>
      <AllergenPicker />
      <section>
        <h2>Giriş ve adresler</h2>
        {isSupabaseConfigured ? (
          <AuthProvider>
            <Account />
            <Toaster />
          </AuthProvider>
        ) : (
          <p className="sub">Hesap açma henüz kapalı. Sepet, plan ve karşılaştırma için hesaba gerek yok.</p>
        )}
      </section>
      <section>
        <h2>Bu cihazdaki bilgiler</h2>
        <p className="sub">Sepetin, son sepetlerin, haftalık planın, evde var dediklerin ve alerjen seçimin yalnızca bu tarayıcıda saklanır.</p>
        <button
          type="button"
          className="o"
          onClick={() => {
            if (!window.confirm('Bu cihazdaki sepetler, plan ve alerjen seçimi silinsin mi?')) return;
            update(initialState());
            notify('Bu cihazdaki bilgiler silindi');
          }}
        >
          Hepsini sil
        </button>
      </section>
    </Frame>
  );
}

function Account() {
  const { user, userProfile, isProfileLoading, pendingVerificationEmail, signOut, addresses, addAddress, deleteAddress } = useAuth();
  const [showAddresses, setShowAddresses] = useState(false);

  if (!user) {
    return (
      <div className="account">
        {pendingVerificationEmail && (
          <p className="say">Doğrulama e-postasını {pendingVerificationEmail} adresine gönderdik. Onayladıktan sonra giriş yapabilirsin.</p>
        )}
        <Tabs defaultValue="login">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Giriş yap</TabsTrigger>
            <TabsTrigger value="signup">Hesap oluştur</TabsTrigger>
          </TabsList>
          <TabsContent value="login"><LoginForm /></TabsContent>
          <TabsContent value="signup"><SignUpForm /></TabsContent>
        </Tabs>
      </div>
    );
  }
  if (showAddresses) {
    return (
      <div className="account">
        <AddressesView onBack={() => setShowAddresses(false)} addresses={addresses} onAdd={addAddress} onDelete={deleteAddress} />
      </div>
    );
  }
  return (
    <>
      <p>
        {userProfile ? `${userProfile.first_name ?? ''} ${userProfile.last_name ?? ''}`.trim() : isProfileLoading ? 'Yükleniyor' : 'Profil bilgisi alınamadı'}
        <small>{user.email}</small>
      </p>
      <div className="row acts">
        <button type="button" className="o" onClick={() => setShowAddresses(true)}>Adreslerim</button>
        <button type="button" className="t" onClick={signOut}>Çıkış yap</button>
      </div>
    </>
  );
}
