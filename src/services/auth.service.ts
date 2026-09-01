import { apiClient, fetchApi } from "@/lib/api-client";
import { signIn } from "next-auth/react";
import type { LoginInput } from "@/lib/validations/auth";
import { useAuthStore } from "@/store/useAuthStore";
import {
  AuthResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
  ResendOtpRequest,
  ResetPasswordRequest,
  UserSummary,
  VerifyOtpRequest,
} from "@/types/api.types";

/**
 * Direct Spring Boot API login request using native fetch
 */
export async function login(credentials: { email: string; password: string }) {
  try {
    return await fetchApi<Record<string, unknown>>("/auth/login", {
      method: "POST",
      body: {
        email: credentials.email.trim(),
        password: credentials.password,
      },
    });
  } catch (error: unknown) {
    const apiErr = error as { message?: string; errors?: Array<{ field?: string; message?: string } | string> };
    const firstError = apiErr.errors?.[0];
    const fieldError =
      typeof firstError === "object" && firstError !== null
        ? firstError.message
        : typeof firstError === "string"
        ? firstError
        : null;

    const serverMessage = fieldError || apiErr.message || "Login failed. Please check your credentials.";
    throw new Error(serverMessage);
  }
}

/**
 * Full session and store synchronization on login
 */
export async function loginWithApi(credentials: { email: string; password: string }): Promise<{
  user: UserSummary;
  accessToken: string;
  refreshToken: string;
  redirectTo: string;
}> {
  const data = await login(credentials);

  // Safely extract from ApiResponse envelope ('payload' or 'data') OR direct response body
  const rawObj = (data && typeof data === "object" ? (data as Record<string, unknown>) : {}) as Record<string, unknown>;
  const payload =
    (rawObj.payload && typeof rawObj.payload === "object" ? (rawObj.payload as Record<string, unknown>) : null) ||
    (rawObj.data && typeof rawObj.data === "object" ? (rawObj.data as Record<string, unknown>) : null) ||
    rawObj;

  if (!payload || typeof payload !== "object") {
    throw new Error((rawObj.message as string) || "Invalid email or password");
  }

  const accessToken =
    (payload.accessToken as string) ||
    (payload.token as string) ||
    (payload.access_token as string) ||
    (payload.jwt as string);

  if (!accessToken) {
    throw new Error(
      (payload.message as string) ||
        (rawObj.message as string) ||
        "Authentication failed: No access token returned by the server."
    );
  }

  const refreshToken =
    (payload.refreshToken as string) ||
    (payload.refresh_token as string) ||
    "";

  if (!refreshToken) {
    throw new Error(
      (payload.message as string) ||
        (rawObj.message as string) ||
        "Authentication failed: No refresh token returned by the server."
    );
  }

  const rawUser = (payload.user || payload.userInfo || payload.principal || payload) as Record<
    string,
    unknown
  >;

  const rawAvatar =
    (rawUser.avatarUrl as string) ||
    (rawUser.profileImageUrl as string) ||
    (rawUser.avatar as string) ||
    (rawUser.image as string) ||
    undefined;

  const user: UserSummary = {
    id: String(rawUser.id || rawUser.userId || "user-1"),
    firstName:
      (rawUser.firstName as string) ||
      (typeof rawUser.name === "string" ? rawUser.name.split(" ")[0] : "") ||
      (rawUser.username as string) ||
      "User",
    lastName:
      (rawUser.lastName as string) ||
      (typeof rawUser.name === "string" ? rawUser.name.split(" ").slice(1).join(" ") : "") ||
      "",
    username:
      (rawUser.username as string) ||
      (rawUser.email as string)?.split("@")[0] ||
      "user",
    email: (rawUser.email as string) || credentials.email.trim(),
    role: (
      (rawUser.role as string)?.toUpperCase() ||
      ((rawUser.roles as string[])?.[0]?.replace("ROLE_", "")) ||
      "STUDENT"
    ) as "STUDENT" | "INSTRUCTOR" | "ADMIN",
    fullName:
      (rawUser.fullName as string) ||
      [rawUser.firstName, rawUser.lastName].filter(Boolean).join(" ") ||
      undefined,
    avatar: rawAvatar,
    avatarUrl: rawAvatar,
    profileImageUrl: rawAvatar,
  };

  useAuthStore.getState().setAuth(user, accessToken, refreshToken);

  // 2. Persist token in browser cookies & localStorage
  if (typeof window !== "undefined") {
    localStorage.setItem("cortex_access_token", accessToken);
    localStorage.setItem("cortex_auth_token", accessToken);
    localStorage.setItem("cortex_refresh_token", refreshToken);
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("token", accessToken);

    if (typeof document !== "undefined") {
      document.cookie = `cortex_access_token=${encodeURIComponent(accessToken)}; path=/; max-age=86400; SameSite=Lax`;
      document.cookie = `cortex_refresh_token=${encodeURIComponent(refreshToken)}; path=/; max-age=604800; SameSite=Lax`;
      document.cookie = "cortex_auth=true; path=/; max-age=86400; SameSite=Lax";
    }
  }

  // 3. Sync NextAuth session
  try {
    await signIn("credentials", {
      email: credentials.email.trim(),
      password: credentials.password,
      redirect: false,
    });
  } catch {
    // Non-blocking NextAuth fallback
  }

  // Determine redirection based on user role
  let redirectTo = "/questions";
  const userRole = user.role.toUpperCase();
  if (userRole === "ADMIN") {
    redirectTo = "/admin";
  }

  return {
    user,
    accessToken,
    refreshToken,
    redirectTo,
  };
}

/**
 * High-level handler for UI LoginForm submission
 */
export async function loginAction(data: LoginInput): Promise<{
  success: boolean;
  message: string;
  redirectTo?: string;
  user?: UserSummary;
}> {
  try {
    const result = await loginWithApi({
      email: data.email,
      password: data.password,
    });

    return {
      success: true,
      message: "Login successful.",
      redirectTo: result.redirectTo,
      user: result.user,
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Invalid email or password. Please check your credentials.";

    return {
      success: false,
      message,
    };
  }
}

export const authService = {
  /**
   * 1. Login user -> POST /api/v1/auth/login
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    const res = await loginWithApi(data);
    return {
      accessToken: res.accessToken,
      refreshToken: res.refreshToken,
      tokenType: "Bearer",
      expiresIn: 86400,
      refreshExpiresIn: 604800,
      user: res.user,
    };
  },

  /**
   * 2. Register new account -> POST /api/v1/auth/register
   */
  async register(data: RegisterRequest): Promise<RegisterResponse> {
    return apiClient.post<RegisterResponse>("/auth/register", data);
  },

  /**
   * 3. Verify OTP code -> POST /api/v1/auth/verify-otp
   */
  async verifyOtp(data: VerifyOtpRequest): Promise<{ userId: string; email: string; status: string }> {
    return apiClient.post<{ userId: string; email: string; status: string }>("/auth/verify-otp", data);
  },

  /**
   * 4. Resend OTP code -> POST /api/v1/auth/resend-otp
   */
  async resendOtp(payload: ResendOtpRequest | { email: string } | string): Promise<{ email: string; resendIntervalMinutes: number }> {
    const body = typeof payload === "string" ? { email: payload } : payload;
    return apiClient.post<{ email: string; resendIntervalMinutes: number }>("/auth/resend-otp", body);
  },

  /**
   * 5. Get current authenticated user profile -> GET /api/v1/auth/me
   */
  async getMe(): Promise<UserSummary> {
    const rawUser = await apiClient.get<Record<string, unknown>>("/auth/me");
    const avatar =
      (rawUser.avatarUrl as string) ||
      (rawUser.profileImageUrl as string) ||
      (rawUser.avatar as string) ||
      undefined;

    const user: UserSummary = {
      id: String(rawUser.id || ""),
      firstName: String(rawUser.firstName || ""),
      lastName: String(rawUser.lastName || ""),
      fullName:
        String(rawUser.fullName || "").trim() ||
        [rawUser.firstName, rawUser.lastName].filter(Boolean).join(" "),
      username: String(rawUser.username || ""),
      email: String(rawUser.email || ""),
      role: String(rawUser.role || "STUDENT").toUpperCase() as "STUDENT" | "INSTRUCTOR" | "ADMIN",
      avatar,
      avatarUrl: avatar,
      profileImageUrl: avatar,
    };

    if (user.id) {
      useAuthStore.getState().setUser(user);
    }
    return user;
  },

  /**
   * 6. Request password reset OTP -> POST /api/v1/auth/forgot-password
   */
  async forgotPassword(data: ForgotPasswordRequest): Promise<{ email: string }> {
    return apiClient.post<{ email: string }>("/auth/forgot-password", data);
  },

  /**
   * 7. Submit new password with OTP -> POST /api/v1/auth/reset-password
   */
  async resetPassword(data: ResetPasswordRequest): Promise<{ email: string }> {
    return apiClient.post<{ email: string }>("/auth/reset-password", data);
  },

  /**
   * 8. Change password for logged-in user -> PUT /api/v1/auth/change-password
   */
  async changePassword(data: ChangePasswordRequest): Promise<void> {
    await apiClient.put<void>("/auth/change-password", data);
  },

  /**
   * 9. Logout -> POST /api/v1/auth/logout + clear state
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout").catch(() => {});
    } catch {
      // Handled
    } finally {
      useAuthStore.getState().clearAuth();
    }
  },
};

export default authService;
