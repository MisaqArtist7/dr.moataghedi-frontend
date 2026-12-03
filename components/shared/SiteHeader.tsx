import Image from "next/image";
import Link from "next/link";
import { CalendarCheck2, LogIn } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SITE_INFO, SITE_NAV_ITEMS } from "@/lib/site-config";
import { HeaderNav } from "./HeaderNav";
import { MobileMenu } from "./MobileMenu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 shadow-xs shadow-primary/5 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-6 lg:px-8">
        {/* Brand Logo (auto switches between logo.png and logo-white.png in dark mode) */}
        <Link
          href="/"
          className="flex items-center"
          aria-label={`صفحه اصلی کلینیک ${SITE_INFO.doctorName}`}
        >
          <Image
            src="/logo.png"
            alt={`لوگو ${SITE_INFO.doctorName}`}
            width={160}
            height={60}
            priority
            className="h-12 w-auto object-contain dark:hidden sm:h-13"
          />
          <Image
            src="/logo-white.png"
            alt={`لوگو ${SITE_INFO.doctorName}`}
            width={160}
            height={60}
            priority
            className="hidden h-12 w-auto object-contain dark:block sm:h-13"
          />
        </Link>

        {/* Desktop Nav with Active State & Icons */}
        <HeaderNav items={SITE_NAV_ITEMS} />

        {/* Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-10 rounded-xl bg-brand px-4 text-sm font-medium text-brand-foreground shadow-xs hover:bg-brand-bright"
            )}
          >
            <LogIn className="size-4" />
            <span>ورود / ثبت‌نام</span>
          </Link>

          <Link
            href="/#contact"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-10 rounded-xl px-4 text-sm font-medium shadow-xs"
            )}
          >
            <CalendarCheck2 className="size-4" />
            <span>رزرو مشاوره</span>
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <MobileMenu items={SITE_NAV_ITEMS} />
      </div>
    </header>
  );
}
