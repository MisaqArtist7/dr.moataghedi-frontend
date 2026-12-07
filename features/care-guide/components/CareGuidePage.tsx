import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  ClipboardCheck,
  Clock,
  Droplets,
  HeartPulse,
  Info,
  MessageSquarePlus,
  Moon,
  Pill,
  Snowflake,
  Stethoscope,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CareGuideTabs } from "./CareGuideTabs";

export function CareGuidePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Luxury Visual Hero Banner: Before & After Surgery Care */}
      <section className="relative overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-xl shadow-primary/15 sm:p-8 lg:p-10">
        {/* Ambient Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-brand-bright/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-1/4 size-64 rounded-full bg-brand/25 blur-3xl"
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

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          {/* Right Side (RTL): Title, Description & Back Link */}
          <div className="space-y-4 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3.5 py-1 text-xs font-semibold text-brand-bright backdrop-blur-sm">
              <Stethoscope className="size-3.5" />
              <span>راهنمای جامع مراجعین کلینیک دکتر معتقدی</span>
            </span>

            <h1 className="text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl lg:text-4xl">
              مراقبت‌ها و نکات{" "}
              <span className="text-brand-bright">قبل و بعد از عمل بینی</span>
            </h1>

            <p className="text-xs leading-7 text-primary-foreground/80 sm:text-sm sm:leading-8">
              همه کارهایی که باید پیش از روز جراحی و در دوران نقاهت انجام دهید؛
              از قطع داروها و آمادگی شب عمل تا خوابیدن صحیح، کمپرس سرد و
              شستشوی بینی.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/consultation"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright sm:text-sm"
              >
                <CalendarCheck2 className="size-4" />
                <span>رزرو نوبت مشاوره</span>
              </Link>
              <Link
                href="/"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 px-4 text-xs font-semibold text-primary-foreground backdrop-blur-sm transition-colors hover:bg-primary-foreground/20 sm:text-sm"
              >
                <ArrowRight className="size-4" />
                <span>صفحه اصلی</span>
              </Link>
            </div>
          </div>

          {/* Left Side (RTL): Visual Before -> After Care Illustration Cards */}
          <div className="lg:col-span-6">
            <div className="relative grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* Visual Card 1: Before Surgery */}
              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-4 shadow-lg ring-1 ring-inset ring-white/15 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300 ring-1 ring-amber-300/30">
                    <ClipboardCheck className="size-5" />
                  </span>
                  <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                    مرحله ۱
                  </span>
                </div>
                <p className="mt-3 text-sm font-extrabold text-white">
                  آمادگی قبل از عمل
                </p>
                <ul className="mt-2.5 space-y-2 text-[11px] text-primary-foreground/85">
                  <li className="flex items-center gap-2">
                    <Pill className="size-3.5 shrink-0 text-amber-300" />
                    <span>قطع رقیق‌کننده‌ها و دخانیات</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Clock className="size-3.5 shrink-0 text-brand-bright" />
                    <span>۸ ساعت ناشتایی پیش از جراحی</span>
                  </li>
                </ul>
              </div>

              {/* Visual Card 2: After Surgery */}
              <div className="relative overflow-hidden rounded-2xl border border-brand-bright/30 bg-brand/20 p-4 shadow-lg ring-1 ring-inset ring-white/15 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand-bright/25 text-brand-bright ring-1 ring-brand-bright/40">
                    <HeartPulse className="size-5" />
                  </span>
                  <span className="rounded-full bg-brand-bright/25 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    مرحله ۲
                  </span>
                </div>
                <p className="mt-3 text-sm font-extrabold text-white">
                  مراقبت بعد از عمل
                </p>
                <ul className="mt-2.5 space-y-2 text-[11px] text-primary-foreground/85">
                  <li className="flex items-center gap-2">
                    <Moon className="size-3.5 shrink-0 text-indigo-300" />
                    <span>خوابیدن طاق‌باز با دو بالش</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Snowflake className="size-3.5 shrink-0 text-sky-300" />
                    <span>کمپرس سرد ملایم و سرم شستشو</span>
                  </li>
                </ul>
              </div>

              {/* Center Connecting Visual Pill */}
              <div className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-[11px] font-semibold text-primary-foreground/90 backdrop-blur-sm sm:col-span-2">
                <Droplets className="size-3.5 text-brand-bright" />
                <span>از آمادگی تا بهبودی کامل؛ قدم‌به‌قدم کنار شما هستیم</span>
                <ArrowLeft className="size-3.5 text-brand-bright" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-10">
        <CareGuideTabs />
      </div>

      {/* Medical Note + Consultation CTA */}
      <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-primary p-6 text-primary-foreground shadow-lg shadow-primary/10 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-start gap-3.5">
          <Info className="mt-0.5 size-5 shrink-0 text-brand-bright" />
          <div>
            <h2 className="text-base font-bold">
              سوال اختصاصی درباره شرایط خودتان دارید؟
            </h2>
            <p className="mt-1 text-xs leading-6 text-primary-foreground/80 sm:text-sm">
              این راهنما جهت آگاهی عمومی است؛ دستورالعمل نهایی هر مراجع بر اساس
              معاینه شخصی توسط دکتر معتقدی تعیین می‌شود.
            </p>
          </div>
        </div>

        <Link
          href="/support"
          className={cn(
            buttonVariants({ variant: "secondary", size: "lg" }),
            "h-11 shrink-0 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground hover:bg-brand-bright"
          )}
        >
          <MessageSquarePlus className="size-4" />
          <span>ارسال سوال به پشتیبانی</span>
        </Link>
      </div>
    </div>
  );
}
