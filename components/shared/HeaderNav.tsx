"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp, Home, ListChecks, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SiteNavIcon, SiteNavItem } from "@/lib/site-config";

export function NavItemIcon({
  icon,
  className,
}: {
  icon: SiteNavIcon;
  className?: string;
}) {
  switch (icon) {
    case "home":
      return <Home className={className} aria-hidden="true" />;
    case "about":
      return <UserRound className={className} aria-hidden="true" />;
    case "process":
      return <ListChecks className={className} aria-hidden="true" />;
    case "faq":
      return <CircleHelp className={className} aria-hidden="true" />;
  }
}

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface HeaderNavProps {
  items: SiteNavItem[];
}

export function HeaderNav({ items }: HeaderNavProps) {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1.5 md:flex" aria-label="منوی اصلی">
      {items.map((item) => {
        const active = isNavItemActive(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm transition-all duration-200",
              active
                ? "bg-brand-soft font-bold text-primary ring-1 ring-brand/25"
                : "font-medium text-foreground/80 hover:bg-muted/80 hover:text-primary"
            )}
          >
            <NavItemIcon
              icon={item.icon}
              className={cn(
                "size-4 shrink-0 transition-colors",
                active
                  ? "text-brand"
                  : "text-muted-foreground group-hover:text-brand"
              )}
            />
            <span>{item.label}</span>
            {active ? (
              <span
                aria-hidden="true"
                className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand"
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
