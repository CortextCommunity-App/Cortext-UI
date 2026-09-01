"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { UserSummary } from "@/types/api.types";

export interface AuthState {
  user: UserSummary | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasHydrated: boolean;

  // Actions
  setAuth: (user: UserSummary, accessToken: string, refreshToken?: string | null) => void;
  setUser: (user: UserSummary) => void;
  setTokens: (accessToken: string, refreshToken?: string | null) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      hasHydrated: false,

      setAuth: (user: UserSummary, accessToken: string, refreshToken?: string | null) => {
        if (typeof document !== "undefined") {
          document.cookie = `cortex_access_token=${encodeURIComponent(accessToken)}; path=/; max-age=604800; SameSite=Lax`;
          if (refreshToken) {
            document.cookie = `cortex_refresh_token=${encodeURIComponent(refreshToken)}; path=/; max-age=604800; SameSite=Lax`;
          }
          document.cookie = `cortex_auth=true; path=/; max-age=604800; SameSite=Lax`;
        }

        if (typeof window !== "undefined") {
          localStorage.setItem("cortex_access_token", accessToken);
          localStorage.setItem("cortex_auth_token", accessToken);
          if (refreshToken) {
            localStorage.setItem("cortex_refresh_token", refreshToken);
          }
        }

        set({
          user,
          accessToken,
          refreshToken: refreshToken ?? null,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      setUser: (user: UserSummary) => {
        set((state) => ({
          user,
          isAuthenticated: state.isAuthenticated || Boolean(state.accessToken),
        }));
      },

      setTokens: (accessToken: string, refreshToken?: string | null) => {
        if (typeof document !== "undefined") {
          document.cookie = `cortex_access_token=${encodeURIComponent(accessToken)}; path=/; max-age=604800; SameSite=Lax`;
          if (refreshToken) {
            document.cookie = `cortex_refresh_token=${encodeURIComponent(refreshToken)}; path=/; max-age=604800; SameSite=Lax`;
          }
        }

        if (typeof window !== "undefined") {
          localStorage.setItem("cortex_access_token", accessToken);
          localStorage.setItem("cortex_auth_token", accessToken);
          if (refreshToken) {
            localStorage.setItem("cortex_refresh_token", refreshToken);
          }
        }

        set((state) => ({
          accessToken,
          refreshToken: refreshToken ?? state.refreshToken,
          isAuthenticated: true,
        }));
      },

      clearAuth: () => {
        if (typeof document !== "undefined") {
          document.cookie = "cortex_access_token=; path=/; max-age=0";
          document.cookie = "cortex_refresh_token=; path=/; max-age=0";
          document.cookie = "cortex_auth=; path=/; max-age=0";
        }

        if (typeof window !== "undefined") {
          localStorage.removeItem("cortex_access_token");
          localStorage.removeItem("cortex_auth_token");
          localStorage.removeItem("cortex_refresh_token");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("token");
        }

        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setHasHydrated: (hydrated: boolean) => {
        set({ hasHydrated: hydrated });
      },
    }),
    {
      name: "cortex_auth_session",
      storage: createJSONStorage(() =>
        typeof window !== "undefined"
          ? localStorage
          : {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            }
      ),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
          // Token will be picked up automatically by apiClient on next request
        }
      },
    }
  )
);

export default useAuthStore;
