import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, FileHeart, ShieldCheck } from "lucide-react";
import { SITE_INFO } from "@/lib/site-config";

interface AuthShellProps {
  children: React.ReactNode;
}

const CLINIC_BENEFITS = [
  {
    icon: CalendarCheck2,
    title: "رزرو و مدیریت نوبت مشاوره",
    description: "انتخاب زمان مشاوره حضوری یا آنلاین بدون معطلی.",
  },
  {
    icon: FileHeart,
    title: "دسترسی به پرونده و مراقبت‌ها",
    description: "مشاهده دستورالعمل‌های اختصاصی قبل و بعد از عمل بینی.",
  },
  {
    icon: ShieldCheck,
    title: "ورود ایمن با کد یک‌بارمصرف",
    description: "حفظ کامل محرمانگی اطلاعات و تصاویر پزشکی شما.",
  },
];

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-12">
      {/* Right Column (Form Area in RTL) */}
      <div className="flex min-h-screen flex-col justify-between px-5 py-6 sm:px-8 lg:col-span-7 lg:px-14 lg:py-10">
        {/* Top Row: Mobile Logo + Back to Home */}
        <div className="mx-auto flex w-full max-w-md items-center justify-between lg:max-w-lg">
          <Link
            href="/"
            className="flex items-center lg:hidden"
            aria-label={`صفحه اصلی ${SITE_INFO.doctorName}`}
          >
            <Image
              src="/logo.png"
              alt={`لوگو ${SITE_INFO.doctorName}`}
              width={136}
              height={51}
              priority
              className="h-10 w-auto object-contain dark:hidden"
            />
            <Image
              src="/logo-white.png"
              alt={`لوگو ${SITE_INFO.doctorName}`}
              width={136}
              height={51}
              priority
              className="hidden h-10 w-auto object-contain dark:block"
            />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand"
          >
            <ArrowRight className="size-4" />
            <span>بازگشت به سایت</span>
          </Link>
        </div>

        {/* Center Card */}
        <main className="mx-auto my-8 w-full max-w-md">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-lg shadow-primary/5 sm:p-8">
            {children}
          </div>
        </main>

        {/* Bottom Copyright */}
        <p className="mx-auto w-full max-w-md text-center text-xs text-muted-foreground">
          © ۱۴۰۵ کلینیک تخصصی {SITE_INFO.doctorName} — {SITE_INFO.specialty}
        </p>
      </div>

      {/* Left Column (Brand Trust Panel on Desktop in RTL) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground lg:col-span-5 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-brand-bright/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-20 size-80 rounded-full bg-brand/25 blur-3xl"
        />

        <div className="relative">
          <Link href="/" aria-label={`صفحه اصلی ${SITE_INFO.doctorName}`}>
            <Image
              src="/logo-white.png"
              alt={`لوگو ${SITE_INFO.doctorName}`}
              width={184}
              height={69}
              priority
              className="h-14 w-auto object-contain"
            />
          </Link>

          <h2 className="mt-10 text-2xl font-extrabold leading-relaxed">
            پنل اختصاصی مراجعین کلینیک{" "}
            <span className="text-brand-bright">{SITE_INFO.doctorName}</span>
          </h2>
          <p className="mt-3 text-sm leading-7 text-primary-foreground/80">
            تمامی مراحل مشاوره، نوبت‌دهی و پیگیری پس از جراحی زیبایی بینی را در
            یک فضای امن و منظم مدیریت کنید.
          </p>
        </div>

        <div className="relative space-y-4">
          {CLINIC_BENEFITS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="flex items-start gap-3.5 rounded-2xl border border-primary-foreground/12 bg-primary-foreground/6 p-4 backdrop-blur-xs"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground">
                <Icon className="size-5" />
              </span>
              <div>
                <h3 className="text-sm font-bold">{title}</h3>
                <p className="mt-1 text-xs leading-6 text-primary-foreground/75">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
