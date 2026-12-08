import type { AuthUser } from "@/types/api.types";

const LAST_SEEN_USERS_KEY = "dr_moataghedi_last_seen_users_at";
const DEFAULT_LOOKBACK_MS = 24 * 60 * 60 * 1000; // 24 hours

export function getLastSeenUsersTimestamp(): number {
  if (typeof window === "undefined") return Date.now();
  const raw = window.localStorage.getItem(LAST_SEEN_USERS_KEY);
  if (raw) {
    const parsed = Date.parse(raw);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return Date.now() - DEFAULT_LOOKBACK_MS;
}

export function markUsersSeen(): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LAST_SEEN_USERS_KEY, new Date().toISOString());
}

export function countNewUsers(users: AuthUser[]): number {
  const cutoff = getLastSeenUsersTimestamp();
  return users.filter((u) => {
    if (u.role !== "USER") return false;
    const createdMs = Date.parse(u.createdAt);
    return !Number.isNaN(createdMs) && createdMs > cutoff;
  }).length;
}
