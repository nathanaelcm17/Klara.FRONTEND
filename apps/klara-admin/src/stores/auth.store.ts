import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserProfile } from '@klara/api-client';
import { clearTokens, setTokens } from '@klara/api-client';

interface AuthStore {
  accessToken: string | null;
  refreshToken: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (tokens: { accessToken: string; refreshToken: string }, user: UserProfile) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,

      login: (tokens, user) => {
        setTokens(tokens);
        set({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user, isAuthenticated: true });
      },

      logout: () => {
        clearTokens();
        set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false });
      },

      hasPermission: permission => !!get().user?.permissions.includes(permission),
    }),
    {
      name: 'klara-admin-auth',
      onRehydrateStorage: () => state => {
        if (state?.accessToken && state.refreshToken) {
          setTokens({ accessToken: state.accessToken, refreshToken: state.refreshToken });
        }
      },
    }
  )
);
