"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { UserSummary } from "@/types/api.types";

export interface AuthState {
  user: UserSummary | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasHydrated: boolean;

  // Actions
  setAuth: (user: UserSummary, token: string) => void;
  setUser: (user: UserSummary) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      hasHydrated: false,

      setAuth: (user: UserSummary, token: string) => {
        if (typeof document !== "undefined") {
          // Set secure cookie for server/middleware compatibility
          document.cookie = `cortex_access_token=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax`;
          document.cookie = `cortex_auth=true; path=/; max-age=604800; SameSite=Lax`;
        }

        if (typeof window !== "undefined") {
          localStorage.setItem("cortex_access_token", token);
          localStorage.setItem("cortex_auth_token", token);
        }

        // Token is automatically resolved by apiClient via resolveAuthToken() on every request.
        // No need to attach headers here.

        set({
          user,
          accessToken: token,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      setUser: (user: UserSummary) => {
        set({ user });
      },

      clearAuth: () => {
        if (typeof document !== "undefined") {
          document.cookie = "cortex_access_token=; path=/; max-age=0";
          document.cookie = "cortex_auth=; path=/; max-age=0";
        }

        if (typeof window !== "undefined") {
          localStorage.removeItem("cortex_access_token");
          localStorage.removeItem("cortex_auth_token");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("token");
        }

        set({
          user: null,
          accessToken: null,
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
