import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  CalendarCheck2,
  Globe,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  ScanFace,
  Stethoscope,
} from "lucide-react";
import {
  CLINIC_INFO,
  DOCTOR_CREDENTIALS,
  DOCTOR_HIGHLIGHTS,
} from "@/features/landing/data/landing-content";

import { cn } from "@/lib/utils";

const HIGHLIGHT_ICONS = [Stethoscope, ScanFace, Award, HeartHandshake];

const CREDENTIAL_ITEM_STYLES = [
  {
    cardHover:
      "hover:border-emerald-300 hover:bg-card hover:shadow-md hover:shadow-emerald-500/15",
    iconBox:
      "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600",
  },
  {
    cardHover:
      "hover:border-indigo-300 hover:bg-card hover:shadow-md hover:shadow-indigo-500/15",
    iconBox:
      "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80 group-hover:bg-indigo-600 group-hover:text-white group-hover:ring-indigo-600",
  },
  {
    cardHover:
      "hover:border-amber-300 hover:bg-card hover:shadow-md hover:shadow-amber-500/15",
    iconBox:
      "bg-amber-50 text-amber-600 ring-1 ring-amber-200/80 group-hover:bg-amber-500 group-hover:text-white group-hover:ring-amber-500",
  },
  {
    cardHover:
      "hover:border-rose-300 hover:bg-card hover:shadow-md hover:shadow-rose-500/15",
    iconBox:
      "bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 group-hover:bg-rose-600 group-hover:text-white group-hover:ring-rose-600",
  },
  {
    cardHover:
      "hover:border-sky-300 hover:bg-card hover:shadow-md hover:shadow-sky-500/15",
    iconBox:
      "bg-sky-50 text-sky-600 ring-1 ring-sky-200/80 group-hover:bg-sky-600 group-hover:text-white group-hover:ring-sky-600",
  },
  {
    cardHover:
      "hover:border-violet-300 hover:bg-card hover:shadow-md hover:shadow-violet-500/15",
    iconBox:
      "bg-violet-50 text-violet-600 ring-1 ring-violet-200/80 group-hover:bg-violet-600 group-hover:text-white group-hover:ring-violet-600",
  },
];

const CREDENTIAL_ICONS = [
  Award,
  HeartPulse,
  GraduationCap,
  BadgeCheck,
  Globe,
  BookOpen,
];

const HIGHLIGHT_CARD_STYLES = CREDENTIAL_ITEM_STYLES.slice(0, 4);

export function AboutDoctorPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-xl shadow-primary/15 sm:p-8 lg:p-10">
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
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200/35 bg-white/15 px-3.5 py-1 text-xs font-semibold text-teal-100 backdrop-blur-sm">
              <Stethoscope className="size-3.5" aria-hidden="true" />
              <span>درباره پزشک و سوابق علمی</span>
            </span>

            <h1 className="text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl lg:text-4xl">
              {CLINIC_INFO.doctorName}
            </h1>

            <p className="text-sm font-semibold text-teal-200 sm:text-base">
              {CLINIC_INFO.specialty}
            </p>

            <p className="text-xs leading-7 text-primary-foreground/85 sm:text-sm sm:leading-8">
              عضو انجمن جراحان پلاستیک ایران و انجمن زیبایی آمریکا با سابقه
              استادیاری در دانشگاه علوم پزشکی بابل. تمرکز تخصصی ایشان بر جراحی
              زیبایی و ترمیمی بینی (به‌ویژه بینی‌های گوشتی و استخوانی) با حفظ
              عملکرد طبیعی تنفس و تناسب چهره است.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {/* <Link
                href="/consultation"
                className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright sm:text-sm"
              >
                <CalendarCheck2 className="size-4" aria-hidden="true" />
                <span>گرفتن نوبت</span>
              </Link> */}
              <a
                href="tel:+989919393800"
                className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright sm:text-sm"
              >
                <CalendarCheck2 className="size-4" aria-hidden="true" />
                <span>تماس برای نوبت‌دهی</span>
              </a>
              <Link
                href="/"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 px-4 text-xs font-semibold text-primary-foreground backdrop-blur-sm transition-colors hover:bg-primary-foreground/20 sm:text-sm"
              >
                <ArrowRight className="size-4" aria-hidden="true" />
                <span>صفحه اصلی</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm overflow-hidden rounded-2xl border border-white/15 bg-secondary/10 shadow-xl ring-1 ring-inset ring-white/15 lg:max-w-none">
              <div className="relative aspect-[4/4.1] w-full overflow-hidden">
                <Image
                  src="/dr.moataghedi.png"
                  alt={`${CLINIC_INFO.doctorName} — ${CLINIC_INFO.specialty}`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 38vw"
                  className="object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/95 via-primary/50 to-transparent px-5 pb-4 pt-14 text-primary-foreground">
                  <p className="text-sm font-extrabold sm:text-base">
                    {CLINIC_INFO.doctorName}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-teal-200">
                    {CLINIC_INFO.specialty}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Credentials Card */}
      <section
        className="mt-12 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8"
        aria-label="گواهینامه‌ها و افتخارات علمی"
      >
        <div className="mx-auto mb-7 max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 text-xs font-semibold text-brand">
            <GraduationCap className="size-3.5" aria-hidden="true" />
            <span>سوابق تحصیلی و عضویت‌های تخصصی</span>
          </span>
          <h2 className="mt-3 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            گواهینامه‌ها و افتخارات علمی
          </h2>
          <p className="mt-2.5 text-xs leading-7 text-muted-foreground sm:text-sm">
            مدارک تخصصی، عضویت در انجمن‌های معتبر جراحی پلاستیک و پیشینه علمی
            دکتر بابک معتقدی.
          </p>
        </div>
        <ul className="grid gap-3.5 sm:grid-cols-2">
          {DOCTOR_CREDENTIALS.map((credential, idx) => {
            const CredentialIcon =
              CREDENTIAL_ICONS[idx % CREDENTIAL_ICONS.length];
            const itemStyle =
              CREDENTIAL_ITEM_STYLES[idx % CREDENTIAL_ITEM_STYLES.length];
            return (
              <li
                key={credential}
                className={cn(
                  "group flex items-center gap-3 rounded-2xl border border-border/70 bg-secondary/35 px-4 py-3 text-xs leading-6 text-foreground/90 transition-all duration-200 hover:-translate-y-0.5 sm:text-sm",
                  itemStyle.cardHover
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-200",
                    itemStyle.iconBox
                  )}
                >
                  <CredentialIcon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-medium">{credential}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Highlights Grid */}
      <section className="mt-12" aria-label="ویژگی‌های تخصصی دکتر معتقدی">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 text-xs font-semibold text-brand">
            <Stethoscope className="size-3.5" aria-hidden="true" />
            <span>رویکرد جراحی و تخصص</span>
          </span>
          <h2 className="mt-3 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            چرا مراجعین دکتر بابک معتقدی را انتخاب می‌کنند؟
          </h2>
          <p className="mt-2.5 text-xs leading-7 text-muted-foreground sm:text-sm">
            ترکیب دانش علمی روز، دقت جراحی و همراهی کامل تیم پزشکی برای رسیدن به
            نتیجه‌ای طبیعی، متناسب و ماندگار.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {DOCTOR_HIGHLIGHTS.map((item, idx) => {
            const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
            const cardStyle =
              HIGHLIGHT_CARD_STYLES[idx % HIGHLIGHT_CARD_STYLES.length];
            return (
              <div
                key={item.title}
                className={cn(
                  "group rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5",
                  cardStyle.cardHover
                )}
              >
                <span
                  className={cn(
                    "flex size-14 items-center justify-center rounded-2xl transition-colors duration-200",
                    cardStyle.iconBox
                  )}
                >
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Dark CTA */}
      <section className="relative mt-12 overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-xl shadow-primary/15 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 size-56 rounded-full bg-brand-bright/25 blur-3xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <h2 className="text-lg font-extrabold text-primary-foreground sm:text-xl">
              آماده مشاوره با دکتر بابک معتقدی هستید؟
            </h2>
            <p className="text-xs leading-7 text-primary-foreground/80 sm:text-sm">
              همین حالا برای هماهنگی نوبت ویزیت حضوری با مطب تماس بگیرید.
            </p>
          </div>
          {/* <Link
            href="/consultation"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright sm:text-sm"
          >
            <CalendarCheck2 className="size-4 shrink-0" aria-hidden="true" />
            <span>گرفتن نوبت</span>
          </Link> */}
          <a
            href="tel:+989919393800"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright sm:text-sm"
          >
            <CalendarCheck2 className="size-4 shrink-0" aria-hidden="true" />
            <span>تماس برای نوبت‌دهی</span>
          </a>
        </div>
      </section>
    </div>
  );
}
