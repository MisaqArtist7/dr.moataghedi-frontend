import type { UserRole } from "@/types/api.types";

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "مدیر سیستم",
  SECRETARY: "منشی مطب",
  USER: "مراجع",
};

export function isStaffRole(role?: UserRole | null): boolean {
  return role === "SUPER_ADMIN" || role === "SECRETARY";
}

export function getPanelRouteForRole(role: UserRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "/admin";
    case "SECRETARY":
      return "/secretary";
    case "USER":
      return "/";
      // return "/dashboard";
  }
}

export function getPanelLabelForRole(role: UserRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "پنل مدیریت";
    case "SECRETARY":
      return "پنل منشی مطب";
    case "USER":
      return "پنل کاربری";
  }
}
