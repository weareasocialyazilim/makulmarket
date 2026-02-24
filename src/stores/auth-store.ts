import type { User } from '@supabase/supabase-js';
import type { UserProfile } from '@/lib/types';
import { create } from '@/lib/simple-store';

type AuthLoadingState = false | 'email' | 'google';

type AuthStore = {
  user: User | null;
  pendingVerificationEmail: string | null;
  userProfile: UserProfile | null;
  isProfileLoading: boolean;
  authLoading: AuthLoadingState;
  setUser: (user: User | null) => void;
  setPendingVerificationEmail: (email: string | null) => void;
  setUserProfile: (profile: UserProfile | null) => void;
  setIsProfileLoading: (loading: boolean) => void;
  setAuthLoading: (state: AuthLoadingState) => void;
};

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  pendingVerificationEmail: null,
  userProfile: null,
  isProfileLoading: true,
  authLoading: false,
  setUser: (user) => set({ user }),
  setPendingVerificationEmail: (email) => set({ pendingVerificationEmail: email }),
  setUserProfile: (profile) => set({ userProfile: profile }),
  setIsProfileLoading: (loading) => set({ isProfileLoading: loading }),
  setAuthLoading: (state) => set({ authLoading: state }),
}));

