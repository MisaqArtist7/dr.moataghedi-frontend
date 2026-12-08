"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Bot,
  CalendarCheck2,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  HelpCircle,
  Images,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquareHeart,
  MessageSquarePlus,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCog,
  UserRound,
  Users,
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

          {menuOpen && typeof document !== "undefined"
            ? createPortal(
                <div
                  aria-hidden="true"
                  onClick={() => setMenuOpen(false)}
                  className="fixed inset-0 z-30 bg-primary/10 backdrop-blur-[2px] transition-opacity duration-200"
                />,
                document.body
              )
            : null}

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
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-teal-200 ring-1 ring-white/25">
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
                      <span className="shrink-0 rounded-full border border-teal-200/40 bg-brand px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                        {ROLE_LABELS[user.role]}
                      </span>
                    </div>
                    <p
                      dir="ltr"
                      className="mt-0.5 text-right text-xs text-primary-foreground/85"
                    >
                      {user.phone}
                    </p>
                  </div>
                </div>
              </div>

              {/* Menu Links (Synced with PanelShell Sidebar) */}
              <div className="mt-2 max-h-[60vh] space-y-1 overflow-y-auto pl-0.5">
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
                    <span>
                      {user.role === "SUPER_ADMIN"
                        ? "نمای کلی مدیریت"
                        : user.role === "SECRETARY"
                          ? "نمای کلی منشی"
                          : "نمای کلی پنل"}
                    </span>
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
                          <CalendarClock className="size-4" />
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
                        <span>تیکت‌های من</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-indigo-600" />
                    </Link>

                    <Link
                      href="/support"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition-colors group-hover:bg-violet-600 group-hover:text-white">
                          <MessageSquarePlus className="size-4" />
                        </span>
                        <span>ارسال تیکت جدید</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-violet-600" />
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
                  </>
                ) : (
                  <>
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
                        <span>تیکت‌های مراجعین</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-indigo-600" />
                    </Link>

                    <Link
                      href="/admin/consultations"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                          <CalendarClock className="size-4" />
                        </span>
                        <span>نوبت‌های مشاوره</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-emerald-600" />
                    </Link>

                    <Link
                      href="/admin/assistant"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition-colors group-hover:bg-sky-600 group-hover:text-white">
                          <Sparkles className="size-4" />
                        </span>
                        <span>سوالات دستیار هوشمند</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-sky-600" />
                    </Link>

                    <Link
                      href="/admin/faqs"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-colors group-hover:bg-amber-500 group-hover:text-white">
                          <HelpCircle className="size-4" />
                        </span>
                        <span>سوالات متداول</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-amber-600" />
                    </Link>

                    <Link
                      href="/admin/gallery"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition-colors group-hover:bg-violet-600 group-hover:text-white">
                          <Images className="size-4" />
                        </span>
                        <span>مدیریت گالری</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-violet-600" />
                    </Link>

                    <Link
                      href="/admin/reviews"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition-colors group-hover:bg-rose-600 group-hover:text-white">
                          <MessageSquareHeart className="size-4" />
                        </span>
                        <span>نظرات و نظرسنجی</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-rose-600" />
                    </Link>

                    <Link
                      href="/admin/users"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal-600 group-hover:text-white">
                          <Users className="size-4" />
                        </span>
                        <span>
                          {user.role === "SUPER_ADMIN"
                            ? "کاربران و نقش‌ها"
                            : "لیست کاربران"}
                        </span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-teal-700" />
                    </Link>

                    <Link
                      href="/admin/trash"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="group flex w-full items-center justify-between rounded-2xl px-2.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 transition-colors group-hover:bg-rose-600 group-hover:text-white">
                          <Trash2 className="size-4" />
                        </span>
                        <span>سطل زباله</span>
                      </span>
                      <ChevronLeft className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-rose-600" />
                    </Link>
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
