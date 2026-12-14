import { apiClient, ApiError } from "@/lib/api-client";
import type { AuthUser } from "@/types/api.types";
import type {
  AdminLoginPayload,
  AuthSessionData,
  LogoutData,
} from "../types/auth.types";

/**
 * Auth API services.
 * Authentication tokens are stored strictly in HttpOnly cookies managed by the backend.
 */

export async function adminLogin(
  payload: AdminLoginPayload
): Promise<AuthSessionData> {
  const res = await apiClient.post<AuthSessionData>(
    "/auth/admin/login",
    payload,
    { skipAuthRefresh: true }
  );
  return res.data;
}

export async function refreshSession(): Promise<AuthSessionData> {
  const res = await apiClient.post<AuthSessionData>(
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
