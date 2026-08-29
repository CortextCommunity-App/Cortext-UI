import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { getSession, signOut } from 'next-auth/react';
import { sileo } from 'sileo';
import { ApiResponse } from '@/types/api.types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:8080/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

// Request Interceptor: Attach JWT Bearer token from next-auth session or localStorage
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      if (typeof window !== 'undefined') {
        // 1. Check next-auth session
        const session = await getSession();
        const sessionToken =
          (session as { accessToken?: string })?.accessToken ||
          (session?.user as { token?: string })?.token;

        // 2. Check localStorage fallback
        const localToken =
          localStorage.getItem('cortex_auth_token') ||
          localStorage.getItem('accessToken') ||
          localStorage.getItem('token');

        const token = sessionToken || localToken;

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch (error) {
      console.warn('Failed to resolve authentication token:', error);
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response Interceptor: 401 handling and error unwrap
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('cortex_auth_token');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('token');
        await signOut({ redirect: true, callbackUrl: '/login' });
      }
    } else if (error.response?.data?.errors && Array.isArray(error.response.data.errors) && error.response.data.errors.length > 0) {
      // Show field validation error toast
      const firstError = error.response.data.errors[0];
      if (typeof window !== 'undefined') {
        sileo.error({
          title: 'Validation Error',
          description: `${firstError.field}: ${firstError.message}`,
        });
      }
    } else if (error.response?.data?.message && typeof window !== 'undefined') {
      sileo.error({
        title: 'Request Failed',
        description: error.response.data.message,
      });
    }
    return Promise.reject(error);
  }
);

/**
 * Helper to unwrap standard ApiResponse payload
 */
export async function unwrapApi<T>(promise: Promise<AxiosResponse<ApiResponse<T>>>): Promise<T> {
  try {
    const res = await promise;
    return res.data.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
}

export default apiClient;
