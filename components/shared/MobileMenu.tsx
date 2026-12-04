"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, UserRound, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/features/auth";
import { cn } from "@/lib/utils";
import type { SiteNavItem } from "@/lib/site-config";
import { isNavItemActive, NavItemIcon } from "./HeaderNav";

interface MobileMenuProps {
  items: SiteNavItem[];
}

export function MobileMenu({ items }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "بستن منو" : "باز کردن منو"}
        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {open ? (
        <div className="absolute inset-x-0 top-full border-b border-border bg-card/95 px-5 pb-6 pt-4 shadow-lg backdrop-blur-md">
          <nav className="flex flex-col gap-1.5" aria-label="منوی موبایل">
            {items.map((item) => {
              const active = isNavItemActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors",
                    active
                      ? "font-bold text-brand"
                      : "font-medium text-foreground/80 hover:text-brand"
                  )}
                >
                  <NavItemIcon
                    icon={item.icon}
                    className={cn(
                      "size-4 shrink-0",
                      active ? "text-brand" : "text-muted-foreground"
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            {user ? (
              <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm">
                <span className="inline-flex items-center gap-2 font-bold text-primary">
                  <UserRound className="size-4 text-brand" />
                  <span>{user.fullName || user.phone}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void logout();
                    setOpen(false);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-destructive"
                >
                  <LogOut className="size-3.5" />
                  <span>خروج</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-11 w-full rounded-xl bg-brand text-sm text-brand-foreground hover:bg-brand-bright"
                )}
              >
                ورود / ثبت‌نام
              </Link>
            )}
            <Link
              href="/consultation"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "h-11 w-full rounded-xl text-sm"
              )}
            >
              رزرو نوبت مشاوره
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
