import axios from "axios";
import { getSession, signOut } from "next-auth/react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Request Interceptor: Attach JWT Bearer token if session exists
apiClient.interceptors.request.use(
  async (config) => {
    try {
      if (typeof window !== "undefined") {
        const session = await getSession();
        // Prefer NextAuth, then fall back to the Spring JWT persisted by loginWithApi.
        const sessionToken =
          (session as { accessToken?: string })?.accessToken ||
          (session?.user as { token?: string })?.token;
        const cookieToken = document.cookie
          .split(";")
          .map((cookie) => cookie.trim())
          .find((cookie) => cookie.startsWith("cortex_access_token="))
          ?.split("=")
          .slice(1)
          .join("=");
        const token =
          sessionToken ||
          (cookieToken ? decodeURIComponent(cookieToken) : null) ||
          localStorage.getItem("cortex_access_token") ||
          localStorage.getItem("cortex_auth_token") ||
          localStorage.getItem("accessToken") ||
          localStorage.getItem("token");

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch (error) {
      console.warn("Failed to attach session token to request:", error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response Interceptor: Global 401 handling -> trigger sign out and redirect
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        await signOut({ redirect: true, callbackUrl: "/login" });
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
