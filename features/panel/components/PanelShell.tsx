"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarClock,
  HelpCircle,
  Home,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  MessageSquarePlus,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import { fetchAdminReviews } from "@/features/reviews";
import { fetchAllTickets, fetchMyTickets } from "@/features/support";
import { SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import {
  fetchAllConsultations,
  fetchAllUsers,
  fetchMyNotifications,
} from "../services/panel.service";
import { countNewUsers, markUsersSeen } from "../utils/seen-users";
import { isTicketReplyUnseen } from "../utils/seen-tickets";
import {
  useNotificationsChanged,
  usePanelLiveSync,
} from "../utils/live-sync";
import { PanelNotificationsBell } from "./PanelNotificationsBell";

interface PanelNavLink {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

function getPanelNavLinks(role?: string): PanelNavLink[] {
  if (role === "SUPER_ADMIN") {
    return [
      { label: "نمای کلی مدیریت", href: "/admin", icon: ShieldCheck },
      { label: "تیکت‌های مراجعین", href: "/admin/tickets", icon: MessageSquareText },
      { label: "نوبت‌های مشاوره", href: "/admin/consultations", icon: CalendarClock },
      { label: "سوالات دستیار هوشمند", href: "/admin/assistant", icon: Sparkles },
      { label: "سوالات متداول", href: "/admin/faqs", icon: HelpCircle },
      { label: "مدیریت گالری", href: "/admin/gallery", icon: Images },
      { label: "نظرات و نظرسنجی", href: "/admin/reviews", icon: MessageSquareHeart },
      { label: "کاربران و نقش‌ها", href: "/admin/users", icon: Users },
      { label: "سطل زباله", href: "/admin/trash", icon: Trash2 },
    ];
  }
  if (role === "SECRETARY") {
    return [
      { label: "نمای کلی منشی", href: "/secretary", icon: LayoutDashboard },
      { label: "تیکت‌های مراجعین", href: "/admin/tickets", icon: MessageSquareText },
      { label: "نوبت‌های مشاوره", href: "/admin/consultations", icon: CalendarClock },
      { label: "سوالات دستیار هوشمند", href: "/admin/assistant", icon: Sparkles },
      { label: "سوالات متداول", href: "/admin/faqs", icon: HelpCircle },
      { label: "مدیریت گالری", href: "/admin/gallery", icon: Images },
      { label: "نظرات و نظرسنجی", href: "/admin/reviews", icon: MessageSquareHeart },
      { label: "لیست کاربران", href: "/admin/users", icon: Users },
      { label: "سطل زباله", href: "/admin/trash", icon: Trash2 },
    ];
  }
  return [
    { label: "نمای کلی پنل", href: "/dashboard", icon: LayoutDashboard },
    { label: "نوبت‌های من", href: "/dashboard/consultations", icon: CalendarClock },
    { label: "تیکت‌های من", href: "/dashboard/tickets", icon: MessageSquareText },
    { label: "ارسال تیکت جدید", href: "/support", icon: MessageSquarePlus },
    { label: "دستیار هوشمند", href: "/assistant", icon: Sparkles },
    { label: "اطلاعات من", href: "/dashboard/profile", icon: UserRound },
  ];
}

function getPageMeta(pathname: string): { routeLabel: string; description: string } {
  if (pathname.startsWith("/admin/tickets")) {
    return {
      routeLabel: "تیکت‌های مراجعین",
      description: "دسته‌بندی تیکت‌های پاسخ داده‌نشده، پاسخ داده‌شده و بسته‌شده",
    };
  }
  if (pathname.startsWith("/admin/consultations")) {
    return {
      routeLabel: "نوبت‌های مشاوره",
      description: "مدیریت و تغییر وضعیت درخواست‌های ویزیت حضوری در مطب",
    };
  }
  if (pathname.startsWith("/admin/assistant")) {
    return {
      routeLabel: "سوالات دستیار هوشمند",
      description: "افزودن، ویرایش و حذف سوالات پیشنهادی دستیار هوشمند کلینیک",
    };
  }
  if (pathname.startsWith("/admin/faqs")) {
    return {
      routeLabel: "سوالات متداول",
      description: "مدیریت سوالات متداول و راهنمای مراقبت‌های قبل و بعد از عمل",
    };
  }
  if (pathname.startsWith("/admin/gallery")) {
    return {
      routeLabel: "مدیریت گالری",
      description: "افزودن، ویرایش، حذف و مدیریت لیبل‌های گالری قبل و بعد عمل",
    };
  }
  if (pathname.startsWith("/admin/reviews")) {
    return {
      routeLabel: "نظرات و نظرسنجی مراجعین",
      description: "بررسی، تایید، رد، پاسخ و مدیریت نظرات ثبت‌شده در صفحه اصلی",
    };
  }
  if (pathname.startsWith("/admin/users")) {
    return {
      routeLabel: "کاربران و نقش‌ها",
      description: "لیست کاربران ثبت‌نام‌شده و مدیریت سطوح دسترسی",
    };
  }
  if (pathname.startsWith("/admin/trash")) {
    return {
      routeLabel: "سطل زباله",
      description: "مشاهده و بازگردانی تیکت‌ها، نوبت‌های حذف‌شده و کاربران مسدود",
    };
  }
  if (pathname.startsWith("/admin")) {
    return {
      routeLabel: "نمای کلی",
      description: "اعلان‌ها، شورت‌کات‌ها و وضعیت کلینیک",
    };
  }
  if (pathname.startsWith("/secretary")) {
    return {
      routeLabel: "نمای کلی",
      description: "اعلان‌ها و مدیریت سریع نوبت‌ها و تیکت‌ها",
    };
  }
  if (pathname.startsWith("/dashboard/consultations")) {
    return {
      routeLabel: "نوبت‌های من",
      description: "مشاهده وضعیت نوبت‌های ویزیت حضوری و تاریخ حضور در مطب",
    };
  }
  if (pathname.startsWith("/dashboard/profile")) {
    return {
      routeLabel: "اطلاعات من",
      description: "مشاهده مشخصات حساب کاربری و راهنمای درخواست تغییر اطلاعات",
    };
  }
  if (pathname.startsWith("/dashboard/tickets")) {
    return {
      routeLabel: "تیکت‌های من",
      description: "مشاهده پاسخ‌های کلینیک، ارسال پیام تکمیلی و مدیریت تیکت‌ها",
    };
  }
  return {
    routeLabel: "نمای کلی",
    description: "پیگیری نوبت‌ها و گفتگوی مستقیم با کلینیک",
  };
}

function getPanelHeaderTitle(role?: string): string {
  if (role === "SUPER_ADMIN") return "پنل مدیریت سیستم";
  if (role === "SECRETARY") return "پنل منشی مطب";
  return "پنل اختصاصی مراجع";
}

export function PanelShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarBadges, setSidebarBadges] = useState<
    Record<string, { count: number; tone: "ticket" | "brand" | "indigo" | "rose" | "emerald" }>
  >({});

  async function refreshSidebarBadges() {
    if (!user) return;
    if (user.role === "SUPER_ADMIN" || user.role === "SECRETARY") {
      if (pathname.startsWith("/admin/users")) {
        markUsersSeen();
      }

      const [ticketsRes, consultationsRes, usersRes, reviewsRes] =
        await Promise.all([
          fetchAllTickets({ status: "OPEN", limit: 50 }).catch(() => ({
            data: [],
          })),
          fetchAllConsultations({ status: "PENDING", limit: 50 }).catch(() => ({
            data: [],
          })),
          fetchAllUsers({ limit: 50 }).catch(() => ({ data: [] })),
          fetchAdminReviews({ status: "PENDING", limit: 1 }).catch(() => null),
        ]);

      const next: Record<
        string,
        { count: number; tone: "ticket" | "brand" | "indigo" | "rose" | "emerald" }
      > = {};

      const openTickets = ticketsRes.data.length;
      if (openTickets > 0) {
        next["/admin/tickets"] = { count: openTickets, tone: "ticket" };
      }

      const pendingConsults = consultationsRes.data.length;
      if (pendingConsults > 0) {
        next["/admin/consultations"] = { count: pendingConsults, tone: "brand" };
      }

      const pendingReviews = reviewsRes?.data.stats.pending ?? 0;
      if (pendingReviews > 0) {
        next["/admin/reviews"] = { count: pendingReviews, tone: "rose" };
      }

      const newUsers = countNewUsers(usersRes.data);
      if (newUsers > 0) {
        next["/admin/users"] = { count: newUsers, tone: "indigo" };
      }

      setSidebarBadges(next);
    } else {
      const [notifRes, ticketsRes] = await Promise.all([
        fetchMyNotifications({ unreadOnly: true, limit: 50 }).catch(() => ({
          data: [],
          meta: undefined,
        })),
        fetchMyTickets({ limit: 50 }).catch(() => ({ data: [] })),
      ]);

      const next: Record<
        string,
        { count: number; tone: "ticket" | "brand" | "indigo" | "rose" | "emerald" }
      > = {};

      const unreadVisitNotifs =
        notifRes.meta?.unreadCount ?? notifRes.data.length;
      if (unreadVisitNotifs > 0) {
        next["/dashboard/consultations"] = {
          count: unreadVisitNotifs,
          tone: "brand",
        };
      }

      const answeredCount = ticketsRes.data.filter((t) =>
        isTicketReplyUnseen(t)
      ).length;
      if (answeredCount > 0) {
        next["/dashboard/tickets"] = {
          count: answeredCount,
          tone: "emerald",
        };
      }

      setSidebarBadges(next);
    }
  }

  useEffect(() => {
    if (!user) return;
    void refreshSidebarBadges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, pathname]);

  usePanelLiveSync(refreshSidebarBadges, { enabled: Boolean(user) });
  useNotificationsChanged(() => {
    if (user) void refreshSidebarBadges();
  });

  const navLinks = getPanelNavLinks(user?.role);
  const pageMeta = getPageMeta(pathname);
  const panelTitle = getPanelHeaderTitle(user?.role);
  const RoleIcon =
    user?.role === "SUPER_ADMIN"
      ? ShieldCheck
      : user?.role === "SECRETARY"
        ? CalendarClock
        : UserRound;

  function handleLogout() {
    setSidebarOpen(false);
    void logout().then(() => router.replace("/"));
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        {/* Brand Logo Banner (matches welcome hero card) */}
        <div className="relative mb-4 flex items-center justify-center overflow-hidden rounded-2xl bg-primary px-4 py-4 text-primary-foreground shadow-md shadow-primary/15">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-8 -top-8 size-24 rounded-full bg-brand-bright/30 blur-2xl"
          />
          <Link
            href="/"
            className="relative flex items-center justify-center"
            aria-label={`بازگشت به سایت ${SITE_INFO.doctorName}`}
          >
            <Image
              src="/logo-white.png"
              alt={`لوگو ${SITE_INFO.doctorName}`}
              width={185}
              height={70}
              priority
              className="h-12 w-auto object-contain"
            />
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="بستن منوی پنل"
            className="absolute left-2.5 top-2.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground lg:hidden"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Seamless User Identity Section (matches sidebar surface) */}
        {user ? (
          <div className="border-b border-border/80 pb-4">
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                <UserRound className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground">
                  {user.fullName || "کاربر کلینیک"}
                </p>
                <p
                  dir="ltr"
                  className="mt-0.5 truncate text-right font-mono text-[11px] text-muted-foreground"
                >
                  {user.phone}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Role-Based Navigation */}
        <p className="mt-6 px-2 text-[11px] font-bold tracking-wide text-muted-foreground">
          منوی دسترسی
        </p>
        <nav className="mt-2.5 space-y-1.5" aria-label="منوی پنل">
          {navLinks.map(({ label, href, icon: Icon }) => {
            const active =
              href === "/admin" || href === "/secretary" || href === "/dashboard"
                ? pathname === href
                : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border-r-4 px-3.5 py-2.5 text-sm transition-all duration-150",
                  active
                    ? "border-r-brand bg-brand-soft font-bold text-primary shadow-xs"
                    : "border-r-transparent font-medium text-foreground/75 hover:border-r-brand/45 hover:bg-muted/80 hover:text-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "size-4.5 shrink-0",
                    active ? "text-brand" : "text-muted-foreground"
                  )}
                />
                <span className="flex-1">{label}</span>
                {sidebarBadges[href] ? (
                  <span
                    className={cn(
                      "inline-flex min-w-6 items-center justify-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold shadow-xs",
                      sidebarBadges[href].tone === "ticket" &&
                        "bg-status-ticket text-white",
                      sidebarBadges[href].tone === "brand" &&
                        "bg-brand text-brand-foreground",
                      sidebarBadges[href].tone === "indigo" &&
                        "bg-indigo-600 text-white",
                      sidebarBadges[href].tone === "rose" &&
                        "bg-rose-600 text-white",
                      sidebarBadges[href].tone === "emerald" &&
                        "bg-emerald-600 text-white"
                    )}
                  >
                    <span className="size-1.5 animate-pulse rounded-full bg-white" />
                    <span>
                      {sidebarBadges[href].count.toLocaleString("fa-IR")}
                    </span>
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="mt-8 space-y-1.5 border-t border-border pt-4">
        <Link
          href="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5 rounded-xl border-r-4 border-r-transparent px-3.5 py-2.5 text-sm font-medium text-foreground/75 transition-all duration-150 hover:border-r-brand/45 hover:bg-muted/80 hover:text-foreground"
        >
          <Home className="size-4.5 text-muted-foreground" />
          <span>بازگشت به وب‌سایت</span>
        </Link>

        {user ? (
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-r-4 border-r-transparent px-3.5 py-2.5 text-sm font-semibold text-destructive transition-all duration-150 hover:border-r-destructive hover:bg-destructive/10"
          >
            <LogOut className="size-4.5" />
            <span>خروج از سیستم</span>
          </button>
        ) : null}
      </div>
    </div>
  );

  if (isLoading || !user) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background px-3 py-4 text-foreground sm:px-5 sm:py-6 lg:px-7">
      <div className="mx-auto flex max-w-7xl items-start gap-6">
        {/* Modern Floating Desktop Sidebar (not fixed edge-to-edge) */}
        <aside className="hidden w-70 shrink-0 rounded-3xl border border-border bg-card shadow-lg shadow-primary/6 lg:block">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen ? (
          <div
            className="fixed inset-0 z-50 bg-primary/55 p-3 backdrop-blur-xs lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <aside
              onClick={(e) => e.stopPropagation()}
              className="h-full w-72 overflow-y-auto rounded-3xl border border-border bg-card shadow-2xl"
            >
              {sidebarContent}
            </aside>
          </div>
        ) : null}

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {/* Modern Floating Header Bar (not sticky/fixed) */}
          <header className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card px-4 py-3.5 shadow-sm shadow-primary/5 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="باز کردن منوی پنل"
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-foreground lg:hidden"
              >
                <Menu className="size-5" />
              </button>
              <div className="flex items-center gap-3">
                <span className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand sm:flex">
                  <RoleIcon className="size-5" />
                </span>
                <div className="space-y-1.5">
                  <p className="text-sm font-extrabold text-foreground sm:text-base">
                    {panelTitle}
                  </p>
                  <p className="hidden text-xs leading-5 text-muted-foreground sm:block">
                    <span className="font-bold text-brand">
                      {pageMeta.routeLabel}:
                    </span>{" "}
                    <span>{pageMeta.description}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                className="hidden items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 hover:text-brand sm:inline-flex"
              >
                <Home className="size-3.5 text-brand" />
                <span>مشاهده سایت</span>
              </Link>
              <PanelNotificationsBell />
            </div>
          </header>

          {/* Main Content */}
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
