import apiClient, { unwrapApi } from '@/lib/api-client';
import { signIn } from 'next-auth/react';
import { findMockUserByEmail } from '@/lib/mock-users';
import { getRoleRedirectPath } from '@/lib/role-redirect';
import type { LoginInput } from '@/lib/validations/auth';
import {
  ApiResponse,
  AuthResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
  ResetPasswordRequest,
  UserSummary,
  VerifyOtpRequest,
} from '@/types/api.types';

export async function loginWithCredentials(data: LoginInput): Promise<{
  success: boolean;
  message: string;
  redirectTo?: string;
}> {
  const user = findMockUserByEmail(data.email);
  if (!user || user.password !== data.password) {
    return {
      success: false,
      message: "Invalid email or password.",
    };
  }

  const result = await signIn("credentials", {
    email: data.email,
    password: data.password,
    redirect: false,
  });

  if (result?.error) {
    return {
      success: false,
      message: "Invalid credentials.",
    };
  }

  const redirectTo = getRoleRedirectPath(user.role);
  return {
    success: true,
    message: "Login successful.",
    redirectTo,
  };
}

export const authService = {
  async register(data: RegisterRequest): Promise<RegisterResponse> {
    return unwrapApi(apiClient.post<ApiResponse<RegisterResponse>>('/auth/register', data));
  },

  async verifyOtp(data: VerifyOtpRequest): Promise<{ userId: string; email: string; status: string }> {
    return unwrapApi(apiClient.post<ApiResponse<{ userId: string; email: string; status: string }>>('/auth/verify-otp', data));
  },

  async resendOtp(email: string): Promise<{ email: string; resendIntervalMinutes: number }> {
    return unwrapApi(apiClient.post<ApiResponse<{ email: string; resendIntervalMinutes: number }>>('/auth/resend-otp', { email }));
  },

  async login(data: LoginRequest): Promise<AuthResponse> {
    const res = await unwrapApi(apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data));
    if (typeof window !== 'undefined' && res.accessToken) {
      localStorage.setItem('cortex_auth_token', res.accessToken);
    }
    return res;
  },

  async getMe(): Promise<UserSummary> {
    return unwrapApi(apiClient.get<ApiResponse<UserSummary>>('/auth/me'));
  },

  async forgotPassword(data: ForgotPasswordRequest): Promise<{ email: string }> {
    return unwrapApi(apiClient.post<ApiResponse<{ email: string }>>('/auth/forgot-password', data));
  },

  async resetPassword(data: ResetPasswordRequest): Promise<{ email: string }> {
    return unwrapApi(apiClient.post<ApiResponse<{ email: string }>>('/auth/reset-password', data));
  },

  async changePassword(data: ChangePasswordRequest): Promise<void> {
    await apiClient.put<ApiResponse<void>>('/auth/change-password', data);
  },

  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cortex_auth_token');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('token');
    }
  },
};

export default authService;
