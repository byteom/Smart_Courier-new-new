import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';
import type { AuthResponse, AuthUser } from '../types/auth.types';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  twoFactorPending: boolean;
  twoFactorEmail: string;
  twoFactorPassword: string;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isAdmin: false,
  twoFactorPending: false,
  twoFactorEmail: '',
  twoFactorPassword: '',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth: (state, action: PayloadAction<AuthResponse>) => {
      const response = action.payload;
      state.user = {
        userId: response.userId,
        fullName: response.fullName,
        email: response.email,
        phoneNumber: (response as unknown as Record<string, string>).phoneNumber,
        roles: response.roles,
      };
      state.token = response.token;
      state.isAuthenticated = true;
      state.isAdmin = response.roles.includes('ROLE_ADMIN');
      state.twoFactorPending = false;
      state.twoFactorEmail = '';
      state.twoFactorPassword = '';
    },
    setTwoFactorPending: (state, action: PayloadAction<{ email: string; password: string }>) => {
      state.twoFactorPending = true;
      state.twoFactorEmail = action.payload.email;
      state.twoFactorPassword = action.payload.password;
    },
    clearTwoFactorPending: (state) => {
      state.twoFactorPending = false;
      state.twoFactorEmail = '';
      state.twoFactorPassword = '';
    },
    updateProfile: (state, action: PayloadAction<Partial<Pick<AuthUser, 'fullName' | 'phoneNumber' | 'twoFactorEnabled'>>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isAdmin = false;
      state.twoFactorPending = false;
      state.twoFactorEmail = '';
      state.twoFactorPassword = '';
    },
  },
});

export const { setAuth, setTwoFactorPending, clearTwoFactorPending, updateProfile, logout } = authSlice.actions;
export default authSlice.reducer;
