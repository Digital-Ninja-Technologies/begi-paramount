import {
  ApiError,
  type ApiMeta,
  type ApiResponse,
  createApiClient,
  type PaginatedResponse,
} from "@begi-paramount/api-client";
import { APP_BASEPATH, env } from "#/env";

const TOKEN_KEY = "begi_referral_token";

export const getAuthToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setAuthToken = (token: string | null): void => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Storage unavailable
  }
};

export const apiClient = createApiClient({
  baseUrl: env.VITE_API_BASE_URL,
  getToken: getAuthToken,
  onUnauthorized: () => {
    setAuthToken(null);
    if (!env.VITE_USE_MOCKS && typeof window !== "undefined") {
      const target = APP_BASEPATH === "/" ? "/" : `${APP_BASEPATH}/`;
      if (window.location.pathname !== target) {
        window.location.href = target;
      }
    }
  },
});

export { ApiError, type ApiMeta, type ApiResponse, type PaginatedResponse };
