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
  ShieldCheck,
  UserRound,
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
      { label: "پنل مدیریت سیستم", href: "/admin", icon: ShieldCheck },
      { label: "پنل منشی مطب", href: "/secretary", icon: CalendarClock },
    ];
  }
  if (role === "SECRETARY") {
    return [
      { label: "پنل منشی مطب", href: "/secretary", icon: CalendarClock },
    ];
  }
  return [
    { label: "پنل کاربری و نوبت‌ها", href: "/dashboard", icon: LayoutDashboard },
    { label: "رزرو مشاوره جدید", href: "/consultation", icon: CalendarCheck2 },
  ];
}

function getPageTitle(pathname: string): string {
  if (pathname.startsWith("/admin")) return "پنل مدیریت سیستم";
  if (pathname.startsWith("/secretary")) return "پنل منشی مطب";
  return "پنل کاربری";
}

export function PanelShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navLinks = getPanelNavLinks(user?.role);
  const pageTitle = getPageTitle(pathname);

  function handleLogout() {
    setSidebarOpen(false);
    void logout().then(() => router.replace("/"));
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        {/* Brand Logo */}
        <div className="flex items-center justify-between border-b border-sidebar-border pb-4">
          <Link
            href="/"
            className="flex items-center"
            aria-label={`بازگشت به سایت ${SITE_INFO.doctorName}`}
          >
            <Image
              src="/logo.png"
              alt={`لوگو ${SITE_INFO.doctorName}`}
              width={140}
              height={52}
              priority
              className="h-10 w-auto object-contain dark:hidden"
            />
            <Image
              src="/logo-white.png"
              alt={`لوگو ${SITE_INFO.doctorName}`}
              width={140}
              height={52}
              priority
              className="hidden h-10 w-auto object-contain dark:block"
            />
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="بستن منوی پنل"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-sidebar-border text-sidebar-foreground lg:hidden"
          >
            <X className="size-4.5" />
          </button>
        </div>

        {/* User Card */}
        {user ? (
          <div className="mt-4 rounded-2xl border border-sidebar-border bg-card p-3.5 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <UserRound className="size-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-foreground">
                  {user.fullName || "کاربر کلینیک"}
                </p>
                <p
                  dir="ltr"
                  className="truncate text-right font-mono text-[11px] text-muted-foreground"
                >
                  {user.phone}
                </p>
              </div>
            </div>
            <span className="mt-2.5 inline-flex rounded-full bg-brand-soft px-2.5 py-0.5 text-[10px] font-semibold text-primary">
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        ) : null}

        {/* Role-Based Navigation */}
        <nav className="mt-5 space-y-1.5" aria-label="منوی پنل">
          {navLinks.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border-r-4 px-3.5 py-2.5 text-sm transition-all duration-150",
                  active
                    ? "border-r-brand bg-brand-soft font-bold text-brand shadow-xs"
                    : "border-r-transparent font-medium text-sidebar-foreground/80 hover:border-r-brand/45 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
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
      <div className="space-y-1.5 border-t border-sidebar-border pt-4">
        <Link
          href="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5 rounded-xl border-r-4 border-r-transparent px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-all duration-150 hover:border-r-brand/45 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <Home className="size-4.5 text-muted-foreground" />
          <span>مشاهده وب‌سایت</span>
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
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-l border-sidebar-border bg-sidebar text-sidebar-foreground lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-50 bg-primary/55 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="h-full w-72 border-l border-sidebar-border bg-sidebar text-sidebar-foreground shadow-2xl"
          >
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Panel Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/95 px-4 shadow-xs shadow-primary/5 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="باز کردن منوی پنل"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-foreground lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <span className="text-sm font-extrabold text-foreground sm:text-base">
              {pageTitle}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 hover:text-brand sm:inline-flex"
            >
              <Home className="size-3.5 text-brand" />
              <span>صفحه اصلی سایت</span>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        {/* Panel Page Body */}
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
