'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { UserAddress, UserProfile } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface AuthContextValue {
  user: User | null;
  userProfile: UserProfile | null;
  isProfileLoading: boolean;
  pendingVerificationEmail: string | null;
  authLoading: false | 'email' | 'google';
  addresses: UserAddress[];
  selectedAddressId: string | null;
  signUpWithEmail: (email: string, password: string, firstName: string, lastName: string, phoneNumber: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  addAddress: (address: Omit<UserAddress, 'id'>) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  selectAddress: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const pendingVerificationStorageKey = 'makul_pending_verification_email';

/** Hesap ve adres işlemleri. Yalnızca hesap sayfasında kurulur, sitenin geri kalanı hesapsız çalışır */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setProfileLoading] = useState(true);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<false | 'email' | 'google'>(false);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [areAddressesLoading, setAddressesLoading] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  useEffect(() => {
    const pending = localStorage.getItem(pendingVerificationStorageKey);
    if (pending) setPendingVerificationEmail(pending);
  }, []);

  // Initialize Auth state from Supabase
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        if (typeof window !== 'undefined') localStorage.removeItem(pendingVerificationStorageKey);
        setPendingVerificationEmail(null);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        if (typeof window !== 'undefined') localStorage.removeItem(pendingVerificationStorageKey);
        setPendingVerificationEmail(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const getSupabaseConfigError = (): string | null => {
    const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!rawUrl || !anonKey) {
      return 'Supabase ayarları eksik. NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY gerekli.';
    }

    try {
      const parsed = new URL(rawUrl);
      const isProjectUrl =
        parsed.protocol === 'https:' &&
        parsed.hostname.endsWith('.supabase.co') &&
        !parsed.hostname.includes('supabase.com');

      if (!isProjectUrl) {
        return 'Supabase URL yanlış. Dashboard linki değil proje URL’i kullanın: https://<project-ref>.supabase.co';
      }
    } catch {
      return 'Supabase URL geçersiz. Doğru format: https://<project-ref>.supabase.co';
    }

    return null;
  };

  const fetchAddresses = useCallback(async () => {
    if (!user) {
      setAddresses([]);
      return;
    }
    setAddressesLoading(true);
    try {
      const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;
      setAddresses(data as UserAddress[]);
    } catch (error) {
      console.error("Error fetching addresses (Supabase):", error);
    } finally {
      setAddressesLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  useEffect(() => {
    if (!areAddressesLoading && addresses.length > 0 && !addresses.find(a => a.id === selectedAddressId)) {
      setSelectedAddressId(addresses[0].id);
    } else if (!areAddressesLoading && addresses.length === 0) {
      setSelectedAddressId(null);
    }
  }, [addresses, areAddressesLoading, selectedAddressId]);


  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        setProfileLoading(true);
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

          if (error) throw error;
          setUserProfile(data as UserProfile);
        } catch (error) {
          console.error("Error fetching user profile (Supabase):", error);
          setUserProfile(null);
        } finally {
          setProfileLoading(false);
        }
      } else {
        setUserProfile(null);
        setProfileLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const signUpWithEmail = async (email: string, password: string, firstName: string, lastName: string, phoneNumber: string) => {
    const configError = getSupabaseConfigError();
    if (configError) {
      toast({ variant: 'destructive', title: 'Supabase Ayarı Hatalı', description: configError });
      return;
    }

    setAuthLoading('email');
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/profil`,
          data: {
            first_name: firstName,
            last_name: lastName,
            phone_number: phoneNumber,
          }
        }
      });

      if (error) throw error;

      if (data.user) {
        if (data.session) {
          // If a session exists, we can safely create profile immediately.
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              first_name: firstName,
              last_name: lastName,
              email: email,
              phone_number: phoneNumber,
            });

          if (profileError) {
            console.error("Profile creation error:", profileError);
            toast({ variant: 'destructive', title: 'Profil oluşturulamadı', description: 'Veritabanına profiliniz kaydedilirken bir hata oluştu.' });
          } else {
            toast({ title: 'Hesap Oluşturuldu!', description: 'Makul Market\'e hoş geldiniz! Lütfen e-postanızı doğrulayın.' });
          }
        } else {
          if (typeof window !== 'undefined') {
            localStorage.setItem(pendingVerificationStorageKey, email);
          }
          setPendingVerificationEmail(email);
          toast({ title: 'Hesap Oluşturuldu!', description: 'Doğrulama e-postasını açıp hesabınızı onaylayın.' });
        }
      }

    } catch (error: any) {
      const errorMessage =
        error?.message === 'Failed to fetch'
          ? 'Sunucuya bağlanılamadı. İnternet bağlantınızı, reklam engelleyiciyi ve Supabase URL ayarlarını kontrol edin.'
          : (error?.message || 'Bir hata oluştu.');
      toast({ variant: 'destructive', title: 'Kayıt Başarısız', description: errorMessage });
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    const configError = getSupabaseConfigError();
    if (configError) {
      toast({ variant: 'destructive', title: 'Supabase Ayarı Hatalı', description: configError });
      return;
    }

    setAuthLoading('email');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      toast({ title: 'Giriş Başarılı!' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Giriş Başarısız', description: error.message || 'E-posta veya şifre hatalı.' });
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    const configError = getSupabaseConfigError();
    if (configError) {
      toast({ variant: 'destructive', title: 'Supabase Ayarı Hatalı', description: configError });
      return;
    }

    setAuthLoading('google');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/profil`
        }
      });
      if (error) throw error;

      // Note: Profile creation for OAuth is usually handled via Database Triggers in Supabase 
      // or check on the first login/profile fetch.
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Giriş Başarısız', description: 'Google ile giriş yaparken bir sorun oluştu.' });
    } finally {
      setAuthLoading(false);
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({ variant: 'destructive', title: 'Çıkış yapılamadı', description: 'Lütfen tekrar deneyin.' });
      return;
    }
    localStorage.removeItem(pendingVerificationStorageKey);
    setPendingVerificationEmail(null);
    setUserProfile(null);
    setSelectedAddressId(null);
    toast({ title: 'Çıkış yapıldı' });
  };

  const addAddress = async (address: Omit<UserAddress, 'id'>) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Hata', description: 'Adres eklemek için giriş yapmalısınız.' });
      return;
    }
    try {
      const { error } = await supabase
        .from('addresses')
        .insert({
          user_id: user.id,
          name: address.name,
          full_address: address.full_address,
          icon: address.icon,
        });

      if (error) throw error;
      toast({ title: 'Başarılı', description: 'Adresiniz eklendi.' });
      fetchAddresses();
    } catch (error) {
      console.error("Error adding address:", error);
      toast({ variant: 'destructive', title: 'Hata', description: 'Adres eklenirken bir sorun oluştu.' });
    }
  };

  const deleteAddress = async (id: string) => {
    try {
      const { error } = await supabase
        .from('addresses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast({ title: 'Başarılı', description: 'Adresiniz silindi.' });
      fetchAddresses();
    } catch (error) {
      console.error("Error deleting address:", error);
      toast({ variant: 'destructive', title: 'Hata', description: 'Adres silinirken bir sorun oluştu.' });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user, userProfile, isProfileLoading, pendingVerificationEmail, authLoading, addresses, selectedAddressId,
        signUpWithEmail, signInWithEmail, signInWithGoogle, signOut, addAddress, deleteAddress,
        selectAddress: setSelectedAddressId,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth, AuthProvider içinde kullanılmalı');
  return value;
};
