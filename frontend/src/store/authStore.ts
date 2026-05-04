// Zustand auth store — manages JWT token and user session

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthResponse, AuthUser } from '../types/auth.types';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  twoFactorPending: boolean;
  twoFactorEmail: string;
  twoFactorPassword: string;
  setAuth: (response: AuthResponse) => void;
  setTwoFactorPending: (email: string, password: string) => void;
  clearTwoFactorPending: () => void;
  updateProfile: (updates: Partial<Pick<AuthUser, 'fullName' | 'phoneNumber' | 'twoFactorEnabled'>>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,
      twoFactorPending: false,
      twoFactorEmail: '',
      twoFactorPassword: '',
      setAuth: (response) =>
        set({
          user: {
            userId: response.userId,
            fullName: response.fullName,
            email: response.email,
            phoneNumber: (response as unknown as Record<string, string>).phoneNumber,
            roles: response.roles,
          },
          token: response.token,
          isAuthenticated: true,
          isAdmin: response.roles.includes('ROLE_ADMIN'),
          twoFactorPending: false,
          twoFactorEmail: '',
          twoFactorPassword: '',
        }),
      setTwoFactorPending: (email, password) =>
        set({
          twoFactorPending: true,
          twoFactorEmail: email,
          twoFactorPassword: password,
        }),
      clearTwoFactorPending: () =>
        set({
          twoFactorPending: false,
          twoFactorEmail: '',
          twoFactorPassword: '',
        }),
      updateProfile: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),
      logout: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isAdmin: false,
          twoFactorPending: false,
          twoFactorEmail: '',
          twoFactorPassword: '',
        }),
    }),
    {
      name: 'core-logistics-auth',
    }
  )
);
