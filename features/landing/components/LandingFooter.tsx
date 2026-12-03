import { CLINIC_INFO, NAV_ITEMS } from "../data/landing-content";

export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-card py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 text-center sm:px-6 md:flex-row md:text-right lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">
            د.م
          </span>
          <div>
            <p className="text-sm font-bold text-foreground">
              کلینیک {CLINIC_INFO.doctorName}
            </p>
            <p className="text-xs text-muted-foreground">
              {CLINIC_INFO.specialty}
            </p>
          </div>
        </div>

        <nav
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          aria-label="لینک‌های فوتر"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <p className="text-xs text-muted-foreground">
          © ۱۴۰۵ کلینیک {CLINIC_INFO.doctorName} — تمامی حقوق محفوظ است.
        </p>
      </div>
    </footer>
  );
}
