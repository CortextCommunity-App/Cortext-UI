"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { UserSummary } from "@/types/api.types";

const BACKEND_API_URL =
  process.env.BACKEND_INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:8080/api/v1";

export interface AuthState {
  success: boolean;
  error?: string;
  redirectTo?: string;
  user?: UserSummary;
  accessToken?: string;
  refreshToken?: string;
}

/**
 * 1. LOGIN SERVER ACTION
 */
export async function loginAction(
  prevState: AuthState | null | undefined,
  formData: FormData | { email?: string; password?: string }
): Promise<AuthState> {
  const email = (
    formData instanceof FormData
      ? (formData.get("email") as string)
      : formData?.email
  )?.trim();

  const password =
    formData instanceof FormData
      ? (formData.get("password") as string)
      : formData?.password;

  if (!email || !password) {
    return { success: false, error: "Email and password are required." };
  }

  try {
    const res = await fetch(`${BACKEND_API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    const body = await res.json().catch(() => null);

    const payload = body?.payload || body?.data || body;

    if (!res.ok || !body || (body.success === false && !payload)) {
      const firstError = body?.errors?.[0];
      const errorMsg =
        typeof firstError === "object" && firstError !== null
          ? firstError.message
          : typeof firstError === "string"
          ? firstError
          : body?.message || "Invalid email or password.";

      return {
        success: false,
        error: errorMsg,
      };
    }

    const token =
      payload?.accessToken ||
      payload?.token ||
      payload?.access_token ||
      payload?.jwt;

    const refreshToken =
      payload?.refreshToken ||
      payload?.refresh_token;

    if (!token) {
      return {
        success: false,
        error: "Authentication succeeded but no access token was returned.",
      };
    }

    const rawUser =
      payload?.user ||
      payload?.userInfo ||
      payload;

    const user: UserSummary = {
      id: String(rawUser?.id || rawUser?.userId || "user-1"),
      firstName:
        rawUser.firstName ||
        (typeof rawUser.name === "string" ? rawUser.name.split(" ")[0] : "") ||
        rawUser.username ||
        "User",
      lastName:
        rawUser.lastName ||
        (typeof rawUser.name === "string"
          ? rawUser.name.split(" ").slice(1).join(" ")
          : "") ||
        "",
      username:
        rawUser.username ||
        (typeof rawUser.email === "string" ? rawUser.email.split("@")[0] : "user"),
      email: rawUser.email || email,
      role:
        (String(rawUser.role || "STUDENT").toUpperCase() as
          | "STUDENT"
          | "INSTRUCTOR"
          | "ADMIN") || "STUDENT",
      fullName:
        String(rawUser.fullName || "").trim() ||
        [rawUser.firstName, rawUser.lastName].filter(Boolean).join(" "),
      avatar:
        rawUser.avatarUrl ||
        rawUser.profileImageUrl ||
        rawUser.avatar,
      avatarUrl:
        rawUser.avatarUrl ||
        rawUser.profileImageUrl ||
        rawUser.avatar,
      profileImageUrl:
        rawUser.profileImageUrl ||
        rawUser.avatarUrl ||
        rawUser.avatar,
    };

    // Set secure HTTP-only cookie on the Next.js server
    const cookieStore = await cookies();
    cookieStore.set("cortex_access_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60, // 1 hour
    });

    if (refreshToken) {
      cookieStore.set("cortex_refresh_token", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    cookieStore.set("cortex_auth", "true", {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    const roleStr = String(user.role).toUpperCase();
    const redirectTo =
      roleStr === "ADMIN" || roleStr === "ROLE_ADMIN" ? "/admin" : "/questions";

    return {
      success: true,
      redirectTo,
      user,
      accessToken: token,
      refreshToken,
    };
  } catch (err: unknown) {
    const errorMsg =
      err instanceof Error
        ? err.message
        : "Backend authentication service unavailable. Check Spring Boot server.";

    return {
      success: false,
      error: errorMsg,
    };
  }
}

/**
 * 2. REGISTER SERVER ACTION
 */
export async function registerAction(
  prevState: AuthState | null | undefined,
  formData:
    | FormData
    | {
        firstName: string;
        lastName: string;
        username?: string;
        email: string;
        password: string;
        role: "STUDENT" | "INSTRUCTOR";
      }
): Promise<AuthState> {
  const firstName =
    formData instanceof FormData
      ? (formData.get("firstName") as string)?.trim()
      : formData?.firstName?.trim();
  const lastName =
    formData instanceof FormData
      ? (formData.get("lastName") as string)?.trim()
      : formData?.lastName?.trim();
  const username =
    formData instanceof FormData
      ? (formData.get("username") as string)?.trim()
      : formData?.username?.trim();
  const email =
    formData instanceof FormData
      ? (formData.get("email") as string)?.trim()
      : formData?.email?.trim();
  const password =
    formData instanceof FormData
      ? (formData.get("password") as string)
      : formData?.password;
  const role =
    formData instanceof FormData
      ? ((formData.get("role") as string)?.toUpperCase() as
          | "STUDENT"
          | "INSTRUCTOR")
      : formData?.role;

  if (!firstName || !lastName || !email || !password) {
    return { success: false, error: "All required fields must be provided." };
  }

  try {
    const res = await fetch(`${BACKEND_API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        username: username || email.split("@")[0],
        email,
        password,
        role: role || "STUDENT",
      }),
      cache: "no-store",
    });

    const body = await res.json().catch(() => null);

    if (!res.ok || !body || (body.success === false && !body.data)) {
      const firstError = body?.errors?.[0];
      const errorMsg =
        typeof firstError === "object" && firstError !== null
          ? firstError.message
          : typeof firstError === "string"
          ? firstError
          : body?.message || "Registration failed.";

      return {
        success: false,
        error: errorMsg,
      };
    }

    return {
      success: true,
      redirectTo: `/verify-otp?email=${encodeURIComponent(email)}`,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Backend service unavailable. Could not complete registration.",
    };
  }
}

/**
 * 3. VERIFY OTP SERVER ACTION
 */
export async function verifyOtpAction(
  prevState: AuthState | null | undefined,
  formData: FormData | { email: string; otpCode: string }
): Promise<AuthState> {
  const email = (
    formData instanceof FormData
      ? (formData.get("email") as string)
      : formData?.email
  )?.trim();
  const otpCode = (
    formData instanceof FormData
      ? (formData.get("otpCode") as string)
      : formData?.otpCode
  )?.trim();

  if (!email || !otpCode) {
    return { success: false, error: "Email and OTP code are required." };
  }

  try {
    const res = await fetch(`${BACKEND_API_URL}/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otpCode }),
      cache: "no-store",
    });

    const body = await res.json().catch(() => null);

    if (!res.ok || !body || body.success === false) {
      return {
        success: false,
        error: body?.message || "Invalid or expired OTP code.",
      };
    }

    return {
      success: true,
      redirectTo: "/login",
    };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Backend service unavailable. Could not verify OTP.",
    };
  }
}

/**
 * 4. RESEND OTP SERVER ACTION
 */
export async function resendOtpAction(
  email: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${BACKEND_API_URL}/auth/resend-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }),
      cache: "no-store",
    });

    const body = await res.json().catch(() => null);

    if (!res.ok || !body || body.success === false) {
      return {
        success: false,
        error: body?.message || "Failed to resend OTP code.",
      };
    }

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "Service unavailable to resend OTP.",
    };
  }
}

/**
 * 5. FORGOT PASSWORD SERVER ACTION
 */
export async function forgotPasswordAction(
  email: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${BACKEND_API_URL}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }),
      cache: "no-store",
    });

    const body = await res.json().catch(() => null);

    if (!res.ok || !body || body.success === false) {
      return {
        success: false,
        error: body?.message || "Failed to process forgot password request.",
      };
    }

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Service unavailable to request password reset.",
    };
  }
}

/**
 * 6. RESET PASSWORD SERVER ACTION
 */
export async function resetPasswordAction(
  payload: {
    email: string;
    otpCode: string;
    newPassword: string;
    confirmPassword?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${BACKEND_API_URL}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: payload.email.trim(),
        otpCode: payload.otpCode.trim(),
        newPassword: payload.newPassword,
        confirmPassword: payload.confirmPassword || payload.newPassword,
      }),
      cache: "no-store",
    });

    const body = await res.json().catch(() => null);

    if (!res.ok || !body || body.success === false) {
      return {
        success: false,
        error: body?.message || "Failed to reset password. Please check your OTP.",
      };
    }

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Service unavailable to reset password.",
    };
  }
}

/**
 * 7. LOGOUT SERVER ACTION
 */
export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get("cortex_access_token")?.value;

  if (token) {
    try {
      await fetch(`${BACKEND_API_URL}/auth/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });
    } catch {
      // Backend logout notice
    }
  }

  cookieStore.delete("cortex_access_token");
  cookieStore.delete("cortex_refresh_token");
  cookieStore.delete("cortex_auth");
  redirect("/login");
}
