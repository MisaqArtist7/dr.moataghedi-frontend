"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp, Home, Images, ListChecks, Phone, UserRound } from "lucide-react";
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
    case "gallery":
      return <Images className={className} aria-hidden="true" />;
    case "faq":
      return <CircleHelp className={className} aria-hidden="true" />;
    case "contact":
      return <Phone className={className} aria-hidden="true" />;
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
    <nav className="hidden items-center gap-4 md:flex lg:gap-6" aria-label="منوی اصلی">
      {items.map((item) => {
        const active = isNavItemActive(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group inline-flex items-center gap-1.5 whitespace-nowrap py-2 text-sm transition-colors duration-200",
              active
                ? "font-bold text-brand"
                : "font-medium text-foreground/75 hover:text-brand"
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
          </Link>
        );
      })}
    </nav>
  );
}
