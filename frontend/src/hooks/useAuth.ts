// Custom hook for auth operations using React Query mutations

import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '../api/auth.api';
import { useAuthStore } from '../store/authStore';
import type {
  LoginRequest,
  Login2faRequest,
  LoginOtpVerifyRequest,
  SignupOtpRequest,
  SignupOtpVerifyRequest,
  TwoFactorToggleRequest,
} from '../types/auth.types';

export function useAuth() {
  const navigate = useNavigate();
  const { setAuth, logout, user, isAuthenticated, isAdmin, clearTwoFactorPending } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (response) => {
      setAuth(response);
      toast.success(`Welcome back, ${response.fullName}!`);
      navigate('/dashboard');
    },
    onError: (err: any) => {
      if (err.response?.status === 202 && err.response?.data?.requiresOtp) {
        // Handled by component
        return;
      }
      toast.error(err.response?.data?.error || 'Invalid email or password.');
    },
  });

  const login2faMutation = useMutation({
    mutationFn: (data: Login2faRequest) => authApi.loginWith2fa(data),
    onSuccess: (response) => {
      clearTwoFactorPending();
      setAuth(response);
      toast.success(`Welcome back, ${response.fullName}!`);
      navigate('/dashboard');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Invalid OTP.');
    },
  });

  const requestLoginOtpMutation = useMutation({
    mutationFn: (data: { email: string }) => authApi.requestLoginOtp(data),
    onSuccess: () => {
      toast.success('OTP sent to your email.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to send OTP.');
    },
  });

  const verifyLoginOtpMutation = useMutation({
    mutationFn: (data: LoginOtpVerifyRequest) => authApi.verifyLoginOtp(data),
    onSuccess: (response) => {
      setAuth(response);
      toast.success(`Welcome back, ${response.fullName}!`);
      navigate('/dashboard');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Invalid OTP.');
    },
  });

  const requestSignupOtpMutation = useMutation({
    mutationFn: (data: SignupOtpRequest) => authApi.requestSignupOtp(data),
    onSuccess: () => {
      toast.success('OTP sent to your email.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to send OTP.');
    },
  });

  const verifySignupOtpMutation = useMutation({
    mutationFn: (data: SignupOtpVerifyRequest) => authApi.verifySignupOtp(data),
    onSuccess: (response) => {
      setAuth(response);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Invalid OTP or signup failed.');
    },
  });

  const toggle2faMutation = useMutation({
    mutationFn: (data: TwoFactorToggleRequest) => authApi.toggleTwoFactor(data),
    onSuccess: (response) => {
      useAuthStore.getState().updateProfile({ twoFactorEnabled: response.twoFactorEnabled });
      toast.success(response.twoFactorEnabled ? '2FA enabled successfully.' : '2FA disabled successfully.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to update 2FA setting.');
    },
  });

  // Forgot Password (no auth required)
  const requestForgotPasswordOtpMutation = useMutation({
    mutationFn: (data: { email: string }) => authApi.requestForgotPasswordOtp(data),
    onSuccess: () => {
      toast.success('OTP sent to your email.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to send OTP.');
    },
  });

  const verifyForgotPasswordOtpMutation = useMutation({
    mutationFn: (data: { email: string; otp: string; newPassword: string }) => authApi.verifyForgotPasswordOtp(data),
    onSuccess: () => {
      toast.success('Password reset successfully. Please login with your new password.');
      navigate('/login');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to reset password.');
    },
  });

  // Change Password (authenticated, OTP-based)
  const requestChangePasswordOtpMutation = useMutation({
    mutationFn: () => authApi.requestChangePasswordOtp(),
    onSuccess: () => {
      toast.success('OTP sent to your email.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to send OTP.');
    },
  });

  const verifyChangePasswordOtpMutation = useMutation({
    mutationFn: (data: { otp: string; newPassword: string }) => authApi.verifyChangePasswordOtp(data),
    onSuccess: () => {
      toast.success('Password changed successfully.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to change password.');
    },
  });

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    navigate('/');
  };

  return {
    user,
    isAuthenticated,
    isAdmin,
    login: loginMutation.mutateAsync,
    login2fa: login2faMutation.mutateAsync,
    requestLoginOtp: requestLoginOtpMutation.mutateAsync,
    verifyLoginOtp: verifyLoginOtpMutation.mutateAsync,
    requestSignupOtp: requestSignupOtpMutation.mutateAsync,
    verifySignupOtp: verifySignupOtpMutation.mutateAsync,
    toggle2fa: toggle2faMutation.mutateAsync,
    requestForgotPasswordOtp: requestForgotPasswordOtpMutation.mutateAsync,
    verifyForgotPasswordOtp: verifyForgotPasswordOtpMutation.mutateAsync,
    requestChangePasswordOtp: requestChangePasswordOtpMutation.mutateAsync,
    verifyChangePasswordOtp: verifyChangePasswordOtpMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    isLoggingIn2fa: login2faMutation.isPending,
    isRequestingLoginOtp: requestLoginOtpMutation.isPending,
    isVerifyingLoginOtp: verifyLoginOtpMutation.isPending,
    isRequestingSignupOtp: requestSignupOtpMutation.isPending,
    isVerifyingSignupOtp: verifySignupOtpMutation.isPending,
    isToggling2fa: toggle2faMutation.isPending,
    isRequestingForgotPasswordOtp: requestForgotPasswordOtpMutation.isPending,
    isVerifyingForgotPasswordOtp: verifyForgotPasswordOtpMutation.isPending,
    isRequestingChangePasswordOtp: requestChangePasswordOtpMutation.isPending,
    isVerifyingChangePasswordOtp: verifyChangePasswordOtpMutation.isPending,
    logout: handleLogout,
  };
}

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => authApi.getUsers(),
    enabled: useAuthStore.getState().isAdmin,
  });
}

export function useTwoFactorStatus() {
  return useQuery({
    queryKey: ['2fa-status'],
    queryFn: () => authApi.getTwoFactorStatus(),
    enabled: useAuthStore.getState().isAuthenticated,
  });
}
