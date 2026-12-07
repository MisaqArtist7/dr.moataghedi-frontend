import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Lock,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  children: React.ReactNode;
}

const TRUST_POINTS = [
  {
    icon: CalendarCheck2,
    iconStyle: "bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-300/30",
    title: "نوبت‌دهی آنلاین مشاوره",
    description: "انتخاب زمان مشاوره حضوری یا آنلاین و پیگیری وضعیت نوبت‌ها.",
  },
  {
    icon: ShieldCheck,
    iconStyle: "bg-indigo-400/20 text-indigo-300 ring-1 ring-indigo-300/30",
    title: "پرونده و مراقبت‌های اختصاصی",
    description: "دسترسی امن به توصیه‌های پزشکی قبل و بعد از عمل در پنل مراجع.",
  },
  {
    icon: LockKeyhole,
    iconStyle: "bg-amber-400/20 text-amber-300 ring-1 ring-amber-300/30",
    title: "ورود امن با کد یک‌بارمصرف",
    description: "بدون نیاز به رمز عبور؛ احراز هویت سریع و ایمن با شماره موبایل.",
  },
];

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground lg:grid lg:grid-cols-12">
      {/* Brand Visual Side Panel (Desktop) */}
      <aside className="relative hidden overflow-hidden bg-primary p-10 text-primary-foreground lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-brand-bright/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brand/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />

        <div className="relative">
          <Link
            href="/"
            className="inline-flex items-center"
            aria-label={`صفحه اصلی کلینیک ${SITE_INFO.doctorName}`}
          >
            <Image
              src="/logo-white.png"
              alt={`لوگو ${SITE_INFO.doctorName}`}
              width={180}
              height={68}
              priority
              className="h-14 w-auto object-contain"
            />
          </Link>

          <div className="mt-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-xs font-semibold text-brand-bright backdrop-blur-xs">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>سامانه آنلاین مراجعین</span>
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-extrabold leading-snug xl:text-3xl">
            پنل اختصاصی مراجعین کلینیک{" "}
            <span className="text-brand-bright">{SITE_INFO.doctorName}</span>
          </h2>
          <p className="mt-3 text-sm leading-7 text-primary-foreground/80">
            برای رزرو نوبت مشاوره جراحی زیبایی بینی، مشاهده وضعیت پرونده و
            دریافت پیام‌های یادآوری وارد حساب کاربری خود شوید.
          </p>

          <ul className="mt-8 space-y-3.5">
            {TRUST_POINTS.map(({ icon: Icon, iconStyle, title, description }) => (
              <li
                key={title}
                className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs transition-colors hover:border-white/20 hover:bg-white/10"
              >
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-xl",
                    iconStyle
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-primary-foreground">
                    {title}
                  </p>
                  <p className="mt-0.5 text-xs leading-6 text-primary-foreground/75">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-primary-foreground/65">
          © ۱۴۰۵ کلینیک {SITE_INFO.doctorName} — {SITE_INFO.specialty}
        </p>
      </aside>

      {/* Form Area */}
      <main className="flex flex-1 flex-col justify-between px-5 py-8 sm:px-8 lg:col-span-7 lg:py-10">
        {/* Top Bar */}
        <div className="mx-auto flex w-full max-w-md items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand"
          >
            <ArrowRight className="size-4" />
            <span>بازگشت به صفحه اصلی</span>
          </Link>

          <Link href="/" className="lg:hidden" aria-label="صفحه اصلی">
            <Image
              src="/logo.png"
              alt={`لوگو ${SITE_INFO.doctorName}`}
              width={132}
              height={50}
              priority
              className="h-10 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Centered Auth Card */}
        <div className="mx-auto my-8 w-full max-w-md">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-xl shadow-primary/8 sm:p-8">
            {children}
          </div>
        </div>

        {/* Subtle Footer Note */}
        <p className="mx-auto flex w-full max-w-md items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <Lock className="size-3.5 shrink-0 text-brand" aria-hidden="true" />
          <span>
            اطلاعات شما نزد کلینیک {SITE_INFO.doctorName} کاملاً محرمانه نگهداری
            می‌شود.
          </span>
        </p>
      </main>
    </div>
  );
}
