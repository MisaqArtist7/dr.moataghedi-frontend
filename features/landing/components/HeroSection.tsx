import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarCheck2,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Wind,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CLINIC_INFO, HERO_STATS } from "../data/landing-content";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pb-18 pt-10 sm:pb-24 sm:pt-16 lg:pt-20">
      {/* Subtle brand-tinted ambient glow using CSS variables */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 -z-10 h-[440px] w-[760px] -translate-x-1/2 rounded-full bg-brand-soft/90 blur-3xl"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Right Column (Text in RTL) */}
        <div className="flex flex-col items-start lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="size-3.5 text-brand" />
            <span>
              {CLINIC_INFO.specialty} • {CLINIC_INFO.city}
            </span>
          </div>

          <h1 className="mt-6 text-3xl font-extrabold leading-[1.35] tracking-tight text-foreground sm:text-4xl lg:text-5xl lg:leading-[1.28]">
            جراحی زیبایی بینی با تکیه بر{" "}
            <span className="text-brand underline decoration-brand-bright/50 decoration-2 underline-offset-8">
              تناسب طبیعی چهره
            </span>{" "}
            و تنفس سالم
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
            {CLINIC_INFO.doctorName}، {CLINIC_INFO.specialty} و عضو انجمن
            جراحان پلاستیک ایران و زیبایی آمریکا؛ با تجربه در جراحی بینی‌های
            استخوانی و{" "}
            <strong className="font-semibold text-foreground">
              تمرکز ویژه بر بینی‌های گوشتی و ترمیمی
            </strong>{" "}
            در تهران.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/consultation"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "h-12 rounded-xl px-6 text-sm font-semibold shadow-sm"
              )}
            >
              <CalendarCheck2 className="size-4" />
              <span>رزرو نوبت مشاوره حضوری و آنلاین</span>
            </Link>

            <a
              href="#services"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 rounded-xl border-border bg-card px-6 text-sm font-semibold text-foreground"
              )}
            >
              <span>مشاهده سبک‌های جراحی</span>
              <ArrowLeft className="size-4" />
            </a>
          </div>

          {/* Trust Stats */}
          <div className="mt-12 grid w-full grid-cols-3 gap-4 border-t border-border pt-7 sm:gap-8">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1">
                <span className="text-xl font-extrabold text-primary sm:text-2xl">
                  {stat.value}
                </span>
                <span className="text-xs leading-5 text-muted-foreground sm:text-sm">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Left Column (Doctor Portrait + Key Pillars Card in RTL) */}
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-primary/8">
            {/* Portrait Frame */}
            <div className="relative aspect-[4/4.1] w-full overflow-hidden bg-secondary">
              <Image
                src="/dr.moataghedi.png"
                alt={`${CLINIC_INFO.doctorName} — ${CLINIC_INFO.specialty}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-top"
              />
              {/* Bottom gradient overlay using primary theme token */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/95 via-primary/55 to-transparent px-6 pb-5 pt-16 text-primary-foreground">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-extrabold">
                      {CLINIC_INFO.doctorName}
                    </p>
                    <p className="mt-0.5 text-xs text-primary-foreground/85">
                      {CLINIC_INFO.specialty}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-xs font-medium text-brand-foreground shadow-xs">
                    <ShieldCheck className="size-3.5" />
                    <span>فوق تخصص</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Compact 3-Pillar Strip */}
            <div className="grid grid-cols-3 divide-x divide-x-reverse divide-border bg-card px-2 py-4 text-center">
              <div className="flex flex-col items-center gap-1.5 px-2">
                <Sparkles className="size-4 text-brand" />
                <span className="text-xs font-semibold text-foreground">
                  فرم طبیعی
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5 px-2">
                <Wind className="size-4 text-brand" />
                <span className="text-xs font-semibold text-foreground">
                  تنفس سالم
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5 px-2">
                <CheckCircle2 className="size-4 text-brand" />
                <span className="text-xs font-semibold text-foreground">
                  نقاهت کوتاه
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
