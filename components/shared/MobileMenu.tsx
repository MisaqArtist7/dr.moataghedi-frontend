"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SiteNavItem } from "@/lib/site-config";
import { isNavItemActive, NavItemIcon } from "./HeaderNav";

interface MobileMenuProps {
  items: SiteNavItem[];
}

export function MobileMenu({ items }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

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
                    "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm transition-colors",
                    active
                      ? "border-brand/50 bg-brand-soft font-bold text-primary"
                      : "border-transparent font-medium text-foreground/85 hover:bg-muted hover:text-primary"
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
            <Link
              href="/#contact"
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
