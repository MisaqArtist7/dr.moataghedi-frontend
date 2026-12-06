"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  getPanelLabelForRole,
  getPanelRouteForRole,
  isStaffRole,
  ROLE_LABELS,
  useAuth,
} from "@/features/auth";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

export function HeaderAuthActions() {
  const { user, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const staff = isStaffRole(user?.role);
  const panelHref = user ? getPanelRouteForRole(user.role) : "/dashboard";
  const panelLabel = user ? getPanelLabelForRole(user.role) : "پنل کاربری";

  return (
    <div className="hidden items-center gap-2.5 md:flex">
      <ThemeToggle />

      {!isLoading && user ? (
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className={cn(
              "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border bg-card px-3.5 text-xs font-bold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand",
              menuOpen ? "border-brand/60 text-brand" : "border-border"
            )}
          >
            {staff ? (
              <ShieldCheck className="size-4 text-brand" />
            ) : (
              <UserRound className="size-4 text-brand" />
            )}
            <span className="max-w-32 truncate">
              {user.fullName || user.phone}
            </span>
            <ChevronDown
              className={cn(
                "size-4 text-muted-foreground transition-transform duration-200",
                menuOpen && "rotate-180 text-brand"
              )}
            />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              aria-label="منوی حساب کاربری"
              className="absolute left-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-card p-1.5 shadow-xl shadow-primary/10"
            >
              {/* User Summary Header */}
              <div className="border-b border-border px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-bold text-foreground">
                    {user.fullName || "کاربر کلینیک"}
                  </p>
                  <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-primary">
                    {ROLE_LABELS[user.role]}
                  </span>
                </div>
                <p
                  dir="ltr"
                  className="mt-0.5 text-right text-xs text-muted-foreground"
                >
                  {user.phone}
                </p>
              </div>

              {/* Menu Links */}
              <div className="mt-1 space-y-1">
                <Link
                  href={panelHref}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted hover:text-brand"
                >
                  <LayoutDashboard className="size-4 text-brand" />
                  <span>{panelLabel}</span>
                </Link>

                {user.role === "SUPER_ADMIN" ? (
                  <Link
                    href="/secretary"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted hover:text-brand"
                  >
                    <ShieldCheck className="size-4 text-brand" />
                    <span>پنل منشی مطب</span>
                  </Link>
                ) : null}

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    void logout();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
                >
                  <LogOut className="size-4" />
                  <span>خروج از سیستم</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "h-10 rounded-xl bg-brand px-4 text-sm font-medium text-brand-foreground shadow-xs hover:bg-brand-bright"
          )}
        >
          <LogIn className="size-4" />
          <span>ورود / ثبت‌نام</span>
        </Link>
      )}

      {/* Primary Action: Staff see their Management Panel; Patients/Guests see Consultation Booking */}
      {staff ? (
        <Link
          href={panelHref}
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "h-10 rounded-xl px-4 text-sm font-medium shadow-xs"
          )}
        >
          <LayoutDashboard className="size-4" />
          <span>{panelLabel}</span>
        </Link>
      ) : (
        <Link
          href="/consultation"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "h-10 rounded-xl px-4 text-sm font-medium shadow-xs"
          )}
        >
          <CalendarCheck2 className="size-4" />
          <span>رزرو نوبت ویزیت</span>
        </Link>
      )}
    </div>
  );
}
