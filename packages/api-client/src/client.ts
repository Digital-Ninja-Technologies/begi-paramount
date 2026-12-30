export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type PaginatedResponse<T> = ApiResponse<T> & { meta: ApiMeta };

export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
  public readonly status?: number;
  public readonly data?: unknown;
  public readonly fieldErrors?: FieldErrors;

  constructor(
    message: string,
    status?: number,
    data?: unknown,
    fieldErrors?: FieldErrors,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.fieldErrors = fieldErrors;
  }
}

export interface ApiClientConfig {
  baseUrl: string;
  getToken?: () => string | null;
  onUnauthorized?: (endpoint: string) => void;
  timeoutMs?: number;
  authExcludedPaths?: string[];
}

export type ApiClient = <T>(
  endpoint: string,
  options?: RequestInit,
) => Promise<T>;

function extractErrorDetails(errorData: unknown): {
  message?: string;
  fieldErrors?: FieldErrors;
} {
  if (!errorData || typeof errorData !== "object") {
    return {};
  }

  const record = errorData as Record<string, unknown>;
  const fallbackMessage =
    typeof record.message === "string" && record.message.trim()
      ? record.message.trim()
      : undefined;

  if (record.errors && typeof record.errors === "object") {
    const errs = record.errors as {
      formErrors?: string[];
      fieldErrors?: FieldErrors;
    };

    const parts: string[] = [];
    if (Array.isArray(errs.formErrors)) {
      parts.push(...errs.formErrors.filter(Boolean));
    }
    if (errs.fieldErrors && typeof errs.fieldErrors === "object") {
      for (const messages of Object.values(errs.fieldErrors)) {
        if (Array.isArray(messages)) {
          parts.push(...messages.filter(Boolean));
        }
      }
    }

    return {
      message: parts.length > 0 ? parts.join("\n") : fallbackMessage,
      fieldErrors: errs.fieldErrors,
    };
  }

  return { message: fallbackMessage };
}

export function createApiClient(config: ApiClientConfig): ApiClient {
  const baseUrl = config.baseUrl.replace(/\/+$/, "");
  const timeoutMs = config.timeoutMs ?? 60_000;
  const authExcluded = config.authExcludedPaths ?? [
    "/auth/login",
    "/auth/sign-in",
  ];

  return async function apiClient<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const normalizedEndpoint = endpoint.startsWith("/")
      ? endpoint
      : `/${endpoint}`;
    const isFormData =
      typeof FormData !== "undefined" && options.body instanceof FormData;

    const headers = new Headers(options.headers);
    if (!isFormData && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const token = config.getToken?.();
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    let response: Response;
    try {
      const signal =
        options.signal ??
        (typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
          ? AbortSignal.timeout(timeoutMs)
          : undefined);

      response = await fetch(`${baseUrl}${normalizedEndpoint}`, {
        ...options,
        headers,
        signal,
      });
    } catch (error) {
      throw new ApiError(
        error instanceof Error ? error.message : "Network request failed.",
      );
    }

    if (!response.ok) {
      if (response.status === 401) {
        const isAuthRequest = authExcluded.some((p) =>
          normalizedEndpoint.includes(p),
        );
        if (!isAuthRequest) {
          config.onUnauthorized?.(normalizedEndpoint);
        }
      }

      let errorData: unknown;
      let errorMessage = `Request failed with status ${response.status}`;
      let fieldErrors: FieldErrors | undefined;

      try {
        const text = await response.text();
        if (text) {
          try {
            errorData = JSON.parse(text);
            const details = extractErrorDetails(errorData);
            if (details.message) errorMessage = details.message;
            fieldErrors = details.fieldErrors;
          } catch {
            errorData = text;
            if (text.trim()) errorMessage = text.trim();
          }
        }
      } catch {
        // Ignore unreadable response body
      }

      throw new ApiError(errorMessage, response.status, errorData, fieldErrors);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  };
}
