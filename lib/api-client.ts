import { env } from "@/lib/env";
import type {
  ApiErrorResponse,
  ApiResponse,
  ApiSuccessResponse,
} from "@/types/api.types";

export class ApiError extends Error {
  readonly statusCode: number;
  readonly error: string;
  readonly errors?: unknown;

  constructor(payload: {
    statusCode: number;
    message: string;
    error?: string;
    errors?: unknown;
  }) {
    super(payload.message);
    this.name = "ApiError";
    this.statusCode = payload.statusCode;
    this.error = payload.error ?? "Error";
    this.errors = payload.errors;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Disable automatic single silent refresh on 401 (used internally for /auth/* endpoints). */
  skipAuthRefresh?: boolean;
}

/**
 * Deduplicates concurrent POST /auth/refresh calls so parallel 401s do not race
 * against rotating refresh tokens in PostgreSQL.
 */
let activeRefreshPromise: Promise<boolean> | null = null;

async function silentRefreshSession(baseUrl: string): Promise<boolean> {
  if (typeof window === "undefined") return false;

  if (!activeRefreshPromise) {
    activeRefreshPromise = fetch(`${baseUrl}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        activeRefreshPromise = null;
      });
  }

  return activeRefreshPromise;
}

function getBaseUrl(): string {
  return typeof window === "undefined" ? env.getServerApiUrl() : env.apiUrl;
}

function localizeApiErrorMessage(
  statusCode: number,
  rawMessage?: string
): string {
  const msg = (rawMessage ?? "").trim();
  const lower = msg.toLowerCase();

  if (
    lower.includes("account has been disabled") ||
    lower.includes("account is disabled")
  ) {
    return "حساب کاربری شما به دستور مدیر سیستم موقتاً غیرفعال شده است. برای پیگیری با پشتیبانی مطب تماس بگیرید.";
  }

  if (lower.includes("invalid or expired otp")) {
    return "کد تایید واردشده اشتباه یا منقضی شده است.";
  }

  if (lower.includes("maximum otp") || lower.includes("max attempts")) {
    return "تعداد تلاش‌های مجاز برای وارد کردن کد به پایان رسیده است. لطفاً کد جدید درخواست کنید.";
  }

  if (statusCode === 429 || lower.includes("too many requests") || lower.includes("cooldown")) {
    return "لطفاً ۶۰ ثانیه صبر کنید و سپس دوباره کد تایید درخواست نمایید.";
  }

  if (lower.includes("valid iranian mobile")) {
    return "شماره موبایل واردشده معتبر نیست (مثال: 09123456789).";
  }

  if (msg) {
    // If backend already returned a Persian message, preserve it as-is
    if (/[\u0600-\u06FF]/.test(msg)) return msg;
    if (statusCode === 403) {
      return "شما دسترسی لازم برای انجام این عملیات را ندارید.";
    }
    if (statusCode === 401) {
      return "نشست کاربری شما منقضی شده یا اطلاعات ورود نامعتبر است.";
    }
    if (statusCode === 404) {
      return "مورد درخواستی یافت نشد.";
    }
  }

  if (statusCode >= 500) {
    return "خطای غیرمنتظره سرور رخ داد. لطفاً مجدداً تلاش کنید.";
  }

  return msg || "درخواست با خطا مواجه شد.";
}

async function parseJsonSafe<T>(response: Response): Promise<ApiResponse<T> | null> {
  try {
    return (await response.json()) as ApiResponse<T>;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<ApiSuccessResponse<T>> {
  const { body, headers, skipAuthRefresh = false, ...rest } = options;
  const baseUrl = getBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;

  const requestHeaders = new Headers(headers);
  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const execute = () =>
    fetch(url, {
      ...rest,
      credentials: "include",
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

  let response: Response;
  try {
    response = await execute();
  } catch {
    throw new ApiError({
      statusCode: 0,
      message: "ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت یا وضعیت سرور را بررسی کنید.",
      error: "Network Error",
    });
  }

  // Silent token rotation on 401 (only once, browser-side, non-auth endpoints)
  if (
    response.status === 401 &&
    !skipAuthRefresh &&
    !normalizedPath.startsWith("/auth/")
  ) {
    const refreshed = await silentRefreshSession(baseUrl);
    if (refreshed) {
      response = await execute();
    }
  }

  const parsed = await parseJsonSafe<T>(response);

  if (!response.ok || !parsed || parsed.success === false) {
    const errPayload = parsed as ApiErrorResponse | null;
    const statusCode = errPayload?.statusCode ?? response.status;
    throw new ApiError({
      statusCode,
      message: localizeApiErrorMessage(statusCode, errPayload?.message),
      error: errPayload?.error ?? response.statusText,
      errors: errPayload?.errors,
    });
  }

  return parsed;
}

export const apiClient = {
  get<T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) {
    return apiRequest<T>(path, { ...options, method: "GET" });
  },
  post<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">
  ) {
    return apiRequest<T>(path, { ...options, method: "POST", body });
  },
  patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">
  ) {
    return apiRequest<T>(path, { ...options, method: "PATCH", body });
  },
  put<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">
  ) {
    return apiRequest<T>(path, { ...options, method: "PUT", body });
  },
  delete<T>(
    path: string,
    options?: Omit<ApiRequestOptions, "method" | "body">
  ) {
    return apiRequest<T>(path, { ...options, method: "DELETE" });
  },
};
