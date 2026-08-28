import { signIn } from "next-auth/react";
import apiClient from "@/lib/axios";
import { findMockUserByEmail } from "@/lib/mock-users";
import { getRoleRedirectPath } from "@/lib/role-redirect";
import type { LoginInput } from "@/lib/validations/auth";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface BackendUserDto {
  id: string;
  email: string;
  fullName: string;
  username: string;
  role: "student" | "instructor" | "admin";
  avatarUrl?: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType?: string;
  expiresIn?: number;
  user: BackendUserDto;
}

export const authService = {
  /**
   * Performs Spring Boot REST API login call
   * POST /auth/login
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>(
      "/auth/login",
      credentials,
    );
    return response.data;
  },

  /**
   * Performs Spring Boot REST API registration call
   * POST /auth/register
   */
  async register<T = unknown>(data: unknown): Promise<T> {
    const response = await apiClient.post<T>("/auth/register", data);
    return response.data;
  },

  /**
   * Fetches the currently authenticated profile
   * GET /auth/me
   */
  async getMe(): Promise<BackendUserDto> {
    const response = await apiClient.get<BackendUserDto>("/auth/me");
    return response.data;
  },
};

/**
 * NextAuth credentials flow helper for client components
 */
export async function loginWithCredentials(values: LoginInput) {
  const result = await signIn("credentials", {
    email: values.email,
    password: values.password,
    redirect: false,
  });

  if (result?.error) {
    return {
      success: false,
      message: "Invalid email or password.",
      redirectTo: null,
    };
  }

  const user = findMockUserByEmail(values.email);

  if (!user) {
    return {
      success: false,
      message: "Unable to find user role.",
      redirectTo: null,
    };
  }

  return {
    success: true,
    message: "Login successful.",
    redirectTo: getRoleRedirectPath(user.role),
  };
}
