"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck2,
  CalendarClock,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquarePlus,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { ROLE_LABELS, useAuth } from "@/features/auth";
import { SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";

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
      { label: "کاربران و نقش‌ها", href: "/admin/users", icon: Users },
    ];
  }
  if (role === "SECRETARY") {
    return [
      { label: "نمای کلی منشی", href: "/secretary", icon: LayoutDashboard },
      { label: "تیکت‌های مراجعین", href: "/admin/tickets", icon: MessageSquareText },
      { label: "نوبت‌های مشاوره", href: "/admin/consultations", icon: CalendarClock },
      { label: "لیست کاربران", href: "/admin/users", icon: Users },
    ];
  }
  return [
    { label: "نمای کلی پنل", href: "/dashboard", icon: LayoutDashboard },
    { label: "تیکت‌های من", href: "/dashboard/tickets", icon: MessageSquareText },
    { label: "رزرو مشاوره جدید", href: "/consultation", icon: CalendarCheck2 },
    { label: "ارسال تیکت جدید", href: "/support", icon: MessageSquarePlus },
    { label: "دستیار هوشمند", href: "/assistant", icon: Sparkles },
  ];
}

function getPageMeta(pathname: string): { title: string; subtitle: string } {
  if (pathname.startsWith("/admin/tickets")) {
    return {
      title: "تیکت‌های مراجعین",
      subtitle: "دسته‌بندی تیکت‌های پاسخ داده‌نشده، پاسخ داده‌شده و بسته‌شده",
    };
  }
  if (pathname.startsWith("/admin/consultations")) {
    return {
      title: "نوبت‌های مشاوره",
      subtitle: "مدیریت و تغییر وضعیت درخواست‌های مشاوره حضوری و آنلاین",
    };
  }
  if (pathname.startsWith("/admin/users")) {
    return {
      title: "کاربران و نقش‌ها",
      subtitle: "لیست کاربران ثبت‌نام‌شده و مدیریت سطوح دسترسی",
    };
  }
  if (pathname.startsWith("/admin")) {
    return {
      title: "پنل مدیریت سیستم",
      subtitle: "اعلان‌ها، شورت‌کات‌ها و نمای کلی کلینیک",
    };
  }
  if (pathname.startsWith("/secretary")) {
    return {
      title: "پنل منشی مطب",
      subtitle: "اعلان‌ها و مدیریت سریع نوبت‌ها و تیکت‌ها",
    };
  }
  if (pathname.startsWith("/dashboard/tickets")) {
    return {
      title: "تیکت‌های من",
      subtitle: "مشاهده پاسخ‌های کلینیک، ارسال پیام تکمیلی و مدیریت تیکت‌ها",
    };
  }
  return {
    title: "پنل اختصاصی مراجع",
    subtitle: "پیگیری نوبت‌ها و گفتگوی مستقیم با کلینیک",
  };
}

function getInitials(fullName?: string | null, phone?: string): string {
  if (fullName && fullName.trim().length > 0) {
    const parts = fullName.trim().split(/\s+/);
    return parts
      .slice(0, 2)
      .map((p) => p[0])
      .join("‌");
  }
  return phone ? phone.slice(-2) : "ک";
}

export function PanelShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navLinks = getPanelNavLinks(user?.role);
  const pageMeta = getPageMeta(pathname);

  function handleLogout() {
    setSidebarOpen(false);
    void logout().then(() => router.replace("/"));
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        {/* Brand Logo */}
        <div className="flex items-center justify-between pb-5">
          <Link
            href="/"
            className="flex items-center"
            aria-label={`بازگشت به سایت ${SITE_INFO.doctorName}`}
          >
            <Image
              src="/logo.png"
              alt={`لوگو ${SITE_INFO.doctorName}`}
              width={142}
              height={54}
              priority
              className="h-10 w-auto object-contain dark:hidden"
            />
            <Image
              src="/logo-white.png"
              alt={`لوگو ${SITE_INFO.doctorName}`}
              width={142}
              height={54}
              priority
              className="hidden h-10 w-auto object-contain dark:block"
            />
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="بستن منوی پنل"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-foreground lg:hidden"
          >
            <X className="size-4.5" />
          </button>
        </div>

        {/* Vibrant User Identity Card */}
        {user ? (
          <div className="relative overflow-hidden rounded-2xl bg-primary p-4 text-primary-foreground shadow-md shadow-primary/15">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-8 -top-8 size-24 rounded-full bg-brand-bright/30 blur-2xl"
            />
            <div className="relative flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-sm font-extrabold text-brand-foreground shadow-sm">
                {getInitials(user.fullName, user.phone)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">
                  {user.fullName || "کاربر کلینیک"}
                </p>
                <p
                  dir="ltr"
                  className="mt-0.5 truncate text-right font-mono text-[11px] text-primary-foreground/75"
                >
                  {user.phone}
                </p>
              </div>
            </div>
            <div className="relative mt-3 flex items-center justify-between border-t border-primary-foreground/12 pt-2.5">
              <span className="text-[11px] text-primary-foreground/70">
                سطح حساب
              </span>
              <span className="rounded-full bg-brand-bright/20 px-2.5 py-0.5 text-[11px] font-bold text-brand-bright">
                {ROLE_LABELS[user.role]}
              </span>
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
                <span>{label}</span>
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
              <div>
                <p className="text-sm font-extrabold text-foreground sm:text-base">
                  {pageMeta.title}
                </p>
                <p className="hidden text-xs text-muted-foreground sm:block">
                  {pageMeta.subtitle}
                </p>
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
              <ThemeToggle />
            </div>
          </header>

          {/* Main Content */}
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
