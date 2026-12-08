"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bot,
  CalendarCheck2,
  ChevronDown,
  ChevronLeft,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquareText,
  ShieldCheck,
  UserCog,
  UserRound,
} from "lucide-react";
import {
  getPanelLabelForRole,
  getPanelRouteForRole,
  isStaffRole,
  ROLE_LABELS,
  useAuth,
} from "@/features/auth";
import { cn } from "@/lib/utils";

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
              className="absolute left-0 top-full z-50 mt-2.5 w-72 overflow-hidden rounded-3xl border border-border bg-card p-2 shadow-2xl shadow-primary/15"
            >
              {/* User Summary Header */}
              <div className="relative overflow-hidden rounded-2xl bg-primary p-3.5 text-primary-foreground">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-8 -top-8 size-24 rounded-full bg-brand-bright/25 blur-2xl"
                />
                <div className="relative flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/25 text-brand-bright ring-1 ring-brand-bright/35">
                    {staff ? (
                      <ShieldCheck className="size-5" aria-hidden="true" />
                    ) : (
                      <UserRound className="size-5" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-primary-foreground">
                        {user.fullName || "کاربر کلینیک"}
                      </p>
                      <span className="shrink-0 rounded-full border border-brand-bright/30 bg-brand/25 px-2 py-0.5 text-[10px] font-semibold text-brand-bright">
                        {ROLE_LABELS[user.role]}
                      </span>
                    </div>
                    <p
                      dir="ltr"
                      className="mt-0.5 text-right text-xs text-primary-foreground/75"
                    >
                      {user.phone}
                    </p>
                  </div>
                </div>
              </div>

              {/* Menu Links */}
              <div className="mt-2 space-y-1">
                <Link
                  href={panelHref}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
                      <LayoutDashboard className="size-4" />
                    </span>
                    <span>{panelLabel}</span>
                  </span>
                  <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-brand" />
                </Link>

                {!staff ? (
                  <>
                    <Link
                      href="/dashboard/consultations"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                          <CalendarCheck2 className="size-4" />
                        </span>
                        <span>نوبت‌های من</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-emerald-600" />
                    </Link>

                    <Link
                      href="/dashboard/tickets"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                          <MessageSquareText className="size-4" />
                        </span>
                        <span>تیکت‌ها و پشتیبانی</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-indigo-600" />
                    </Link>

                    <Link
                      href="/dashboard/profile"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-colors group-hover:bg-amber-500 group-hover:text-white">
                          <UserCog className="size-4" />
                        </span>
                        <span>اطلاعات من</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-amber-600" />
                    </Link>

                    <Link
                      href="/assistant"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition-colors group-hover:bg-sky-600 group-hover:text-white">
                          <Bot className="size-4" />
                        </span>
                        <span>دستیار هوشمند</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-sky-600" />
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/admin/consultations"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                          <CalendarCheck2 className="size-4" />
                        </span>
                        <span>مدیریت نوبت‌ها</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-emerald-600" />
                    </Link>

                    <Link
                      href="/admin/tickets"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                          <MessageSquareText className="size-4" />
                        </span>
                        <span>مدیریت تیکت‌ها</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-indigo-600" />
                    </Link>

                    {user.role === "SUPER_ADMIN" ? (
                      <Link
                        href="/secretary"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="flex size-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-colors group-hover:bg-amber-500 group-hover:text-white">
                            <ShieldCheck className="size-4" />
                          </span>
                          <span>پنل منشی مطب</span>
                        </span>
                        <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-amber-600" />
                      </Link>
                    ) : null}
                  </>
                )}
              </div>

              <div className="mt-2 border-t border-border/80 pt-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    void logout();
                  }}
                  className="group flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-2.5 py-2 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
                >
                  <span className="flex size-8 items-center justify-center rounded-xl bg-destructive/10 text-destructive transition-colors group-hover:bg-destructive group-hover:text-white">
                    <LogOut className="size-4" />
                  </span>
                  <span>خروج از سیستم</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <Link
          href="/login"
          className="btn-shiny inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand px-4 text-sm font-medium text-brand-foreground shadow-xs transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <LogIn className="size-4" />
          <span>ورود / ثبت‌نام</span>
        </Link>
      )}

      {/* Primary Action: Staff see their Management Panel; Patients/Guests see Consultation Booking */}
      {staff ? (
        <Link
          href={panelHref}
          className="btn-shiny inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <LayoutDashboard className="size-4" />
          <span>{panelLabel}</span>
        </Link>
      ) : (
        <Link
          href="/consultation"
          className="btn-shiny inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <CalendarCheck2 className="size-4" />
          <span>رزرو نوبت ویزیت</span>
        </Link>
      )}
    </div>
  );
}
