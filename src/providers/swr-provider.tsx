"use client";

import React from "react";
import { SWRConfig } from "swr";
import { fetchApi } from "@/lib/api-client";

/**
 * Global native fetch-based SWR fetcher.
 * Automatically resolves JWT authentication and unwraps Spring Boot ApiResponse envelopes.
 */
export const fetcher = async <T = unknown>(url: string): Promise<T> => {
  return fetchApi<T>(url, { method: "GET" });
};

export function SWRProvider({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig
      value={{
        fetcher,
        revalidateOnFocus: true,
        revalidateOnReconnect: true,
        dedupingInterval: 2000,
        shouldRetryOnError: true,
        errorRetryCount: 3,
      }}
    >
      {children}
    </SWRConfig>
  );
}

export default SWRProvider;
