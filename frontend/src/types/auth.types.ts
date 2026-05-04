// TypeScript types mirroring backend auth DTOs and entities

export type Role = 'ROLE_CUSTOMER' | 'ROLE_ADMIN';

export interface AuthResponse {
  userId: number;
  fullName: string;
  email: string;
  roles: Role[];
  token: string;
  expiresAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Login2faRequest {
  email: string;
  password: string;
  otp: string;
}

export interface LoginOtpVerifyRequest {
  email: string;
  otp: string;
}

export interface SignupRequest {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  roles?: Role[];
}

export interface SignupOtpRequest {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  roles?: Role[];
}

export interface SignupOtpVerifyRequest extends SignupOtpRequest {
  otp: string;
}

export interface UserSummaryResponse {
  id: number;
  fullName: string;
  email: string;
  phoneNumber?: string;
  roles: Role[];
  createdAt: string;
}

export interface AuthUser {
  userId: number;
  fullName: string;
  email: string;
  phoneNumber?: string;
  roles: Role[];
  twoFactorEnabled?: boolean;
}

export interface TwoFactorStatusResponse {
  twoFactorEnabled: boolean;
}

export interface TwoFactorToggleRequest {
  password: string;
  enabled: boolean;
}

export interface OtpRequest {
  email: string;
}
