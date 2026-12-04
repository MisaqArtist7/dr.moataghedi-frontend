import Image from "next/image";
import Link from "next/link";
import { SITE_INFO, SITE_NAV_ITEMS } from "@/lib/site-config";
import { ScrollToTopButton } from "./ScrollToTopButton";

export function SiteFooter() {
  return (
    <footer className="border-t border-primary-foreground/10 bg-primary py-10 text-primary-foreground dark:border-border dark:bg-card dark:text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 text-center sm:px-6 md:flex-row md:text-right lg:px-8">
        <Link
          href="/"
          className="flex items-center"
          aria-label={`کلینیک ${SITE_INFO.doctorName}`}
        >
          <Image
            src="/logo-white.png"
            alt={`لوگو ${SITE_INFO.doctorName}`}
            width={150}
            height={56}
            className="h-11 w-auto object-contain"
          />
        </Link>

        <nav
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          aria-label="لینک‌های فوتر"
        >
          {SITE_NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs font-medium text-primary-foreground/75 transition-colors hover:text-brand-bright dark:text-muted-foreground dark:hover:text-brand"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <p className="text-xs text-primary-foreground/70 dark:text-muted-foreground">
            © ۱۴۰۵ کلینیک {SITE_INFO.doctorName} — تمامی حقوق محفوظ است.
          </p>
          <ScrollToTopButton />
        </div>
      </div>
    </footer>
  );
}
