// Auth API functions — login, signup, user lookup, OTP, password reset

import { apiClient } from './client';
import type {
  AuthResponse,
  LoginRequest,
  Login2faRequest,
  LoginOtpVerifyRequest,
  SignupOtpRequest,
  SignupOtpVerifyRequest,
  UserSummaryResponse,
  TwoFactorStatusResponse,
  TwoFactorToggleRequest,
  OtpRequest,
} from '../types/auth.types';

export const authApi = {
  // Legacy direct signup
  signup: (data: SignupOtpRequest): Promise<AuthResponse> =>
    apiClient.post('/auth/signup', data).then((res) => res.data),

  // OTP-based signup
  requestSignupOtp: (data: SignupOtpRequest): Promise<{ message: string }> =>
    apiClient.post('/auth/signup/otp-request', data).then((res) => res.data),

  verifySignupOtp: (data: SignupOtpVerifyRequest): Promise<AuthResponse> =>
    apiClient.post('/auth/signup/otp-verify', data).then((res) => res.data),

  // Password login
  login: (data: LoginRequest): Promise<AuthResponse | { requiresOtp: boolean; email: string; message: string }> =>
    apiClient.post('/auth/login', data).then((res) => res.data),

  // 2FA login
  loginWith2fa: (data: Login2faRequest): Promise<AuthResponse> =>
    apiClient.post('/auth/login/2fa', data).then((res) => res.data),

  // Passwordless OTP login
  requestLoginOtp: (data: OtpRequest): Promise<{ message: string }> =>
    apiClient.post('/auth/login/otp-request', data).then((res) => res.data),

  verifyLoginOtp: (data: LoginOtpVerifyRequest): Promise<AuthResponse> =>
    apiClient.post('/auth/login/otp-verify', data).then((res) => res.data),

  // 2FA management
  getTwoFactorStatus: (): Promise<TwoFactorStatusResponse> =>
    apiClient.get('/auth/2fa/status').then((res) => res.data),

  toggleTwoFactor: (data: TwoFactorToggleRequest): Promise<TwoFactorStatusResponse> =>
    apiClient.post('/auth/2fa/toggle', data).then((res) => res.data),

  // Forgot password (no auth required)
  requestForgotPasswordOtp: (data: { email: string }): Promise<{ message: string }> =>
    apiClient.post('/auth/forgot-password/otp-request', data).then((res) => res.data),

  verifyForgotPasswordOtp: (data: { email: string; otp: string; newPassword: string }): Promise<{ message: string }> =>
    apiClient.post('/auth/forgot-password/otp-verify', data).then((res) => res.data),

  // Change password (authenticated, OTP-based)
  requestChangePasswordOtp: (): Promise<{ message: string }> =>
    apiClient.post('/auth/change-password/otp-request').then((res) => res.data),

  verifyChangePasswordOtp: (data: { otp: string; newPassword: string }): Promise<{ message: string }> =>
    apiClient.post('/auth/change-password/otp-verify', data).then((res) => res.data),

  getUsers: (): Promise<UserSummaryResponse[]> =>
    apiClient.get('/auth/users').then((res) => res.data),

  getUserById: (id: number): Promise<UserSummaryResponse> =>
    apiClient.get(`/auth/users/${id}`).then((res) => res.data),
};
