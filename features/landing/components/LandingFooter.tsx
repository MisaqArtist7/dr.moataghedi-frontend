import Image from "next/image";
import Link from "next/link";
import { CLINIC_INFO, NAV_ITEMS } from "../data/landing-content";

export function LandingFooter() {
  return (
    <footer className="border-t border-primary-foreground/10 bg-primary py-10 text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 text-center sm:px-6 md:flex-row md:text-right lg:px-8">
        <a
          href="#"
          className="flex items-center"
          aria-label={`کلینیک ${CLINIC_INFO.doctorName}`}
        >
          <Image
            src="/logo-white.png"
            alt={`لوگو ${CLINIC_INFO.doctorName}`}
            width={150}
            height={56}
            className="h-11 w-auto object-contain"
          />
        </a>

        <nav
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          aria-label="لینک‌های فوتر"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs font-medium text-primary-foreground/75 transition-colors hover:text-brand-bright"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <p className="text-xs text-primary-foreground/70">
          © ۱۴۰۵ کلینیک {CLINIC_INFO.doctorName} — تمامی حقوق محفوظ است.
        </p>
      </div>
    </footer>
  );
}
