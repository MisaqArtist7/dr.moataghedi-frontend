import { CalendarCheck2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CLINIC_INFO, NAV_ITEMS } from "../data/landing-content";
import { MobileMenu } from "./MobileMenu";

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5 sm:px-6 lg:px-8">
        {/* Brand */}
        <a href="#" className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-bold tracking-tight text-primary-foreground shadow-xs">
            د.م
          </span>
          <div className="flex flex-col">
            <span className="text-base font-bold leading-tight text-foreground">
              {CLINIC_INFO.doctorName}
            </span>
            <span className="text-xs text-muted-foreground">
              جراحی زیبایی و ترمیمی بینی
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="منوی اصلی">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <a
            href="#contact"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-10 rounded-xl px-4 text-sm font-medium shadow-xs"
            )}
          >
            <CalendarCheck2 className="size-4" />
            <span>رزرو مشاوره</span>
          </a>
        </div>

        {/* Mobile Menu Trigger */}
        <MobileMenu items={NAV_ITEMS} />
      </div>
    </header>
  );
}
