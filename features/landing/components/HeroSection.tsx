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
    <section className="relative overflow-hidden pb-18 pt-12 sm:pb-24 sm:pt-18 lg:pt-22">
      {/* Subtle ambient background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gold-soft/80 blur-3xl"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Right Column (Text in RTL) */}
        <div className="flex flex-col items-start lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold-soft px-3.5 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="size-3.5 text-gold" />
            <span>
              کلینیک تخصصی {CLINIC_INFO.specialty} • {CLINIC_INFO.city}
            </span>
          </div>

          <h1 className="mt-6 text-3xl font-extrabold leading-[1.35] tracking-tight text-foreground sm:text-4xl lg:text-5xl lg:leading-[1.28]">
            جراحی زیبایی بینی با تکیه بر{" "}
            <span className="text-primary underline decoration-gold/50 decoration-2 underline-offset-8">
              تناسب طبیعی چهره
            </span>{" "}
            و تنفس سالم
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
            در کلینیک {CLINIC_INFO.doctorName}، هر جراحی بینی به‌صورت اختصاصی بر
            اساس آناتومی صورت، ضخامت پوست و ساختار غضروفی طراحی می‌شود؛ تا
            نتیجه‌ای طبیعی، ماندگار و بدون اختلال تنفسی تجربه کنید.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <a
              href="#contact"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "h-12 rounded-xl px-6 text-sm font-semibold shadow-sm"
              )}
            >
              <CalendarCheck2 className="size-4" />
              <span>رزرو نوبت مشاوره حضوری و آنلاین</span>
            </a>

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

        {/* Left Column (Editorial Visual Showcase Card in RTL) */}
        <div className="lg:col-span-5">
          <div className="relative rounded-3xl border border-border bg-card p-6 shadow-xl shadow-primary/5 sm:p-8">
            {/* Top Clinic Card Header */}
            <div className="flex items-center justify-between border-b border-border pb-5">
              <div>
                <p className="text-xs font-medium text-gold">
                  استاندارد جراحی مدرن
                </p>
                <h2 className="mt-1 text-lg font-bold text-foreground">
                  رویکرد سه‌گانه {CLINIC_INFO.doctorName}
                </h2>
              </div>
              <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <ShieldCheck className="size-5" />
              </span>
            </div>

            {/* 3 Pillars */}
            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3.5 rounded-2xl bg-background p-4">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold">
                  <Sparkles className="size-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    طراحی متناسب با نسبت‌های چهره
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    پرهیز از فرم‌های تکراری و مصنوعی؛ ایجاد هماهنگی دقیق میان
                    بینی، لب، پیشانی و چانه.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl bg-background p-4">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold">
                  <Wind className="size-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    حفظ و تقویت راه هوایی
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    اصلاح هم‌زمان انحراف تیغه و تقویت ساختار دریچه‌های تنفسی در
                    حین جراحی زیبایی.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl bg-background p-4">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold">
                  <CheckCircle2 className="size-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    کبودی و نقاهت حداقلی
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    بهره‌گیری از روش‌های ظریف و کم‌تهاجمی برای بازگشت سریع‌تر به
                    زندگی روزمره.
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Clinic Hours Pill */}
            <div className="mt-6 flex items-center justify-between rounded-2xl bg-primary px-4 py-3.5 text-primary-foreground">
              <div className="flex items-center gap-2.5">
                <span className="size-2.5 rounded-full bg-gold" />
                <span className="text-xs font-medium">
                  پذیرش مشاوره حضوری و آنلاین
                </span>
              </div>
              <span className="text-xs text-primary-foreground/80">
                {CLINIC_INFO.city}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
