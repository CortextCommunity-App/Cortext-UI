import { getSession, signOut } from "next-auth/react";
import { sileo } from "sileo";
import { ApiResponse } from "@/types/api.types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080/api/v1";

/**
 * Helper to get cookie by name
 */
function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
}

/**
 * Resolve authenticated token
 */
async function resolveAuthToken(): Promise<string | null> {
  if (typeof window === "undefined") {
    try {
      const { cookies } = await import("next/headers");
      const cookieStore = await cookies();
      const cookieToken = cookieStore.get("cortex_access_token")?.value;
      if (cookieToken) return decodeURIComponent(cookieToken);
    } catch {
      // Ignore outside request context
    }
    return null;
  }

  // 1. Primary: Cookie token
  const cookieToken = getCookie("cortex_access_token");
  if (cookieToken) return cookieToken;

  // 2. Secondary: localStorage
  const localToken =
    localStorage.getItem("cortex_access_token") ||
    localStorage.getItem("cortex_auth_token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("token");
  if (localToken) return localToken;

  // 3. Fallback: NextAuth session
  try {
    const session = await getSession();
    const sessionToken =
      (session as { accessToken?: string })?.accessToken ||
      (session?.user as { token?: string })?.token;
    if (sessionToken) return sessionToken;
  } catch {
    // Handled
  }

  return null;
}

export interface FetchOptions extends Omit<RequestInit, "body"> {
  params?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
}

export class ApiError extends Error {
  status: number;
  data: unknown;
  errors?: Array<{ field?: string; message?: string } | string>;

  constructor(message: string, status: number, data?: unknown, errors?: Array<{ field?: string; message?: string } | string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.errors = errors;
  }
}

/**
 * Core native fetch wrapper with automatic headers, JWT auth, and Spring Boot envelope unwrapping
 */
export async function fetchApi<T = unknown>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { params, body, headers = {}, ...customConfig } = options;

  let url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes("?") ? "&" : "?") + queryString;
    }
  }

  const reqHeaders: Record<string, string> = {
    ...(headers as Record<string, string>),
  };

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (isFormData) {
    delete reqHeaders["Content-Type"];
    delete reqHeaders["content-type"];
  } else if (!reqHeaders["Content-Type"]) {
    reqHeaders["Content-Type"] = "application/json";
  }

  const token = await resolveAuthToken();
  if (token && !reqHeaders["Authorization"]) {
    reqHeaders["Authorization"] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...customConfig,
    headers: reqHeaders,
    body: isFormData ? (body as FormData) : body ? JSON.stringify(body) : undefined,
  };

  let response: Response;
  try {
    response = await fetch(url, config);
  } catch (netErr: unknown) {
    throw new ApiError(
      netErr instanceof Error ? netErr.message : "Network error: Unable to connect to server",
      0
    );
  }

  let data: ApiResponse<T> | T | null = null;
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    try {
      const text = await response.text();
      data = text as unknown as T;
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const isAuthEndpoint =
      url.includes("/auth/login") ||
      url.includes("/auth/register") ||
      url.includes("/auth/verify-otp") ||
      url.includes("/auth/forgot-password") ||
      url.includes("/auth/reset-password");

    const errorPayload = data as { message?: string; errors?: Array<{ field?: string; message?: string } | string> };
    const errorMessage =
      errorPayload?.message ||
      (typeof data === "string" && data ? data : `Request failed with status ${response.status}`);

    if (response.status === 401 && !isAuthEndpoint) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("cortex_access_token");
        localStorage.removeItem("cortex_auth_token");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("token");

        if (typeof document !== "undefined") {
          document.cookie = "cortex_access_token=; path=/; max-age=0";
          document.cookie = "cortex_auth=; path=/; max-age=0";
        }

        try {
          await signOut({ redirect: false, callbackUrl: "/login" });
        } catch {
          // Handled
        }

        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    } else if (
      errorPayload?.errors &&
      Array.isArray(errorPayload.errors) &&
      errorPayload.errors.length > 0
    ) {
      const firstError = errorPayload.errors[0];
      const errorMsg =
        typeof firstError === "object" && firstError !== null
          ? `${firstError.field}: ${firstError.message}`
          : String(firstError);

      if (typeof window !== "undefined" && !isAuthEndpoint) {
        sileo.error({
          title: "Validation Error",
          description: errorMsg,
        });
      }
    }

    throw new ApiError(errorMessage, response.status, data, errorPayload?.errors);
  }

  // Extract payload from Spring Boot ApiResponse envelope
  if (data && typeof data === "object") {
    if ("payload" in data && (data as { payload?: T }).payload !== undefined) {
      return (data as { payload: T }).payload;
    }
    if ("data" in data && (data as ApiResponse<T>).data !== undefined) {
      return (data as ApiResponse<T>).data as T;
    }
  }

  return data as T;
}

/**
 * Standard fetch client methods
 */
export const apiClient = {
  get<T = unknown>(endpoint: string, options?: Omit<FetchOptions, "method" | "body">) {
    return fetchApi<T>(endpoint, { ...options, method: "GET" });
  },

  post<T = unknown>(endpoint: string, body?: unknown, options?: Omit<FetchOptions, "method" | "body">) {
    return fetchApi<T>(endpoint, { ...options, method: "POST", body });
  },

  put<T = unknown>(endpoint: string, body?: unknown, options?: Omit<FetchOptions, "method" | "body">) {
    return fetchApi<T>(endpoint, { ...options, method: "PUT", body });
  },

  patch<T = unknown>(endpoint: string, body?: unknown, options?: Omit<FetchOptions, "method" | "body">) {
    return fetchApi<T>(endpoint, { ...options, method: "PATCH", body });
  },

  delete<T = unknown>(endpoint: string, options?: Omit<FetchOptions, "method" | "body">) {
    return fetchApi<T>(endpoint, { ...options, method: "DELETE" });
  },
};

export default apiClient;
