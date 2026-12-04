import { apiClient, ApiError } from "@/lib/api-client";
import type { AuthUser } from "@/types/api.types";
import type {
  LogoutData,
  OtpRequestData,
  OtpVerifyData,
} from "../types/auth.types";

/**
 * Auth API services aligned with `agent/backend/backend.md` Section 4.1.
 * Authentication tokens are stored strictly in HttpOnly cookies managed by the backend.
 */

export async function requestOtp(phone: string): Promise<OtpRequestData> {
  const res = await apiClient.post<OtpRequestData>(
    "/auth/otp/request",
    { phone },
    { skipAuthRefresh: true }
  );
  return res.data;
}

export async function verifyOtp(payload: {
  phone: string;
  code: string;
  fullName?: string;
}): Promise<OtpVerifyData> {
  const body: { phone: string; code: string; fullName?: string } = {
    phone: payload.phone,
    code: payload.code,
  };
  if (payload.fullName && payload.fullName.trim().length >= 2) {
    body.fullName = payload.fullName.trim();
  }

  const res = await apiClient.post<OtpVerifyData>("/auth/otp/verify", body, {
    skipAuthRefresh: true,
  });
  return res.data;
}

export async function refreshSession(): Promise<OtpVerifyData> {
  const res = await apiClient.post<OtpVerifyData>(
    "/auth/refresh",
    undefined,
    { skipAuthRefresh: true }
  );
  return res.data;
}

export async function logoutSession(): Promise<LogoutData> {
  const res = await apiClient.post<LogoutData>("/auth/logout", undefined, {
    skipAuthRefresh: true,
  });
  return res.data;
}

export async function updateMyProfile(payload: {
  fullName: string;
}): Promise<AuthUser> {
  const res = await apiClient.patch<AuthUser>("/users/me", payload);
  return res.data;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await apiClient.get<AuthUser>("/auth/me", {
      skipAuthRefresh: true,
    });
    return res.data;
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 401) {
      try {
        const refreshed = await refreshSession();
        return refreshed.user;
      } catch {
        return null;
      }
    }
    return null;
  }
}
