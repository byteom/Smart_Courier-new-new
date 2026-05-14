// Custom hook for auth operations using React Query mutations

import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { authApi } from '../api/auth.api';
import { setAuth, clearTwoFactorPending, logout, updateProfile } from '../store/authSlice';
import type { RootState, AppDispatch } from '../store';
import type {
  AuthResponse,
  LoginRequest,
  Login2faRequest,
  LoginOtpVerifyRequest,
  SignupOtpRequest,
  SignupOtpVerifyRequest,
  TwoFactorToggleRequest,
} from '../types/auth.types';

interface ApiError {
  response?: {
    data?: { error?: string; requiresOtp?: boolean };
    status?: number;
  };
}

export function useAuth() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated, isAdmin } = useSelector((state: RootState) => state.auth);

  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (response) => {
      dispatch(setAuth(response as AuthResponse));
      toast.success(`Welcome back, ${(response as AuthResponse).fullName}!`);
      navigate('/dashboard');
    },
    onError: (err: ApiError) => {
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
      dispatch(clearTwoFactorPending());
      dispatch(setAuth(response));
      toast.success(`Welcome back, ${response.fullName}!`);
      navigate('/dashboard');
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.error || 'Invalid OTP.');
    },
  });

  const requestLoginOtpMutation = useMutation({
    mutationFn: (data: { email: string }) => authApi.requestLoginOtp(data),
    onSuccess: () => {
      toast.success('OTP sent to your email.');
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.error || 'Failed to send OTP.');
    },
  });

  const verifyLoginOtpMutation = useMutation({
    mutationFn: (data: LoginOtpVerifyRequest) => authApi.verifyLoginOtp(data),
    onSuccess: (response) => {
      dispatch(setAuth(response));
      toast.success(`Welcome back, ${response.fullName}!`);
      navigate('/dashboard');
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.error || 'Invalid OTP.');
    },
  });

  const requestSignupOtpMutation = useMutation({
    mutationFn: (data: SignupOtpRequest) => authApi.requestSignupOtp(data),
    onSuccess: () => {
      toast.success('OTP sent to your email.');
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.error || 'Failed to send OTP.');
    },
  });

  const verifySignupOtpMutation = useMutation({
    mutationFn: (data: SignupOtpVerifyRequest) => authApi.verifySignupOtp(data),
    onSuccess: (response) => {
      dispatch(setAuth(response));
      toast.success('Account created successfully!');
      navigate('/dashboard');
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.error || 'Invalid OTP or signup failed.');
    },
  });

  const toggle2faMutation = useMutation({
    mutationFn: (data: TwoFactorToggleRequest) => authApi.toggleTwoFactor(data),
    onSuccess: (response) => {
      dispatch(updateProfile({ twoFactorEnabled: response.twoFactorEnabled }));
      toast.success(response.twoFactorEnabled ? '2FA enabled successfully.' : '2FA disabled successfully.');
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.error || 'Failed to update 2FA setting.');
    },
  });

  // Forgot Password (no auth required)
  const requestForgotPasswordOtpMutation = useMutation({
    mutationFn: (data: { email: string }) => authApi.requestForgotPasswordOtp(data),
    onSuccess: () => {
      toast.success('OTP sent to your email.');
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.error || 'Failed to send OTP.');
    },
  });

  const verifyForgotPasswordOtpMutation = useMutation({
    mutationFn: (data: { email: string; otp: string; newPassword: string }) => authApi.verifyForgotPasswordOtp(data),
    onSuccess: () => {
      toast.success('Password reset successfully. Please login with your new password.');
      navigate('/login');
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.error || 'Failed to reset password.');
    },
  });

  // Change Password (authenticated, OTP-based)
  const requestChangePasswordOtpMutation = useMutation({
    mutationFn: () => authApi.requestChangePasswordOtp(),
    onSuccess: () => {
      toast.success('OTP sent to your email.');
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.error || 'Failed to send OTP.');
    },
  });

  const verifyChangePasswordOtpMutation = useMutation({
    mutationFn: (data: { otp: string; newPassword: string }) => authApi.verifyChangePasswordOtp(data),
    onSuccess: () => {
      toast.success('Password changed successfully.');
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.error || 'Failed to change password.');
    },
  });

  const handleLogout = () => {
    dispatch(logout());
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
  const isAdmin = useSelector((state: RootState) => state.auth.isAdmin);
  return useQuery({
    queryKey: ['users'],
    queryFn: () => authApi.getUsers(),
    enabled: isAdmin,
  });
}

export function useTwoFactorStatus() {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  return useQuery({
    queryKey: ['2fa-status'],
    queryFn: () => authApi.getTwoFactorStatus(),
    enabled: isAuthenticated,
  });
}
