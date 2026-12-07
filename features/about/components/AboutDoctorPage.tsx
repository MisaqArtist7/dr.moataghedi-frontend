import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  GraduationCap,
  HeartHandshake,
  MapPin,
  Phone,
  ScanFace,
  Stethoscope,
} from "lucide-react";
import {
  CLINIC_INFO,
  DOCTOR_CREDENTIALS,
  DOCTOR_HIGHLIGHTS,
} from "@/features/landing/data/landing-content";
import {
  CLINIC_PHONES,
  CLINIC_SCHEDULE,
  SITE_INFO,
} from "@/lib/site-config";

const HIGHLIGHT_ICONS = [Stethoscope, ScanFace, Award, HeartHandshake];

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
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3.5 py-1 text-xs font-semibold text-brand-bright backdrop-blur-sm">
              <Stethoscope className="size-3.5" aria-hidden="true" />
              <span>درباره پزشک و سوابق علمی</span>
            </span>

            <h1 className="text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl lg:text-4xl">
              {CLINIC_INFO.doctorName}
            </h1>

            <p className="text-sm font-semibold text-brand-bright sm:text-base">
              {CLINIC_INFO.specialty}
            </p>

            <p className="text-xs leading-7 text-primary-foreground/85 sm:text-sm sm:leading-8">
              عضو انجمن جراحان پلاستیک ایران و انجمن زیبایی آمریکا با سابقه
              استادیاری در دانشگاه علوم پزشکی بابل. تمرکز تخصصی ایشان بر جراحی
              زیبایی و ترمیمی بینی (به‌ویژه بینی‌های گوشتی و استخوانی) با حفظ
              عملکرد طبیعی تنفس و تناسب چهره است.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/consultation"
                className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright sm:text-sm"
              >
                <CalendarCheck2 className="size-4" aria-hidden="true" />
                <span>گرفتن نوبت</span>
              </Link>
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
                  <p className="mt-0.5 text-xs text-brand-bright">
                    {CLINIC_INFO.specialty}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Credentials Card */}
      <section className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7" aria-label="گواهینامه‌ها و افتخارات علمی">
        <div className="flex items-center gap-2.5 text-base font-extrabold text-foreground">
          <span className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <GraduationCap className="size-5" aria-hidden="true" />
          </span>
          <h2>گواهینامه‌ها و افتخارات علمی</h2>
        </div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {DOCTOR_CREDENTIALS.map((credential) => (
            <li
              key={credential}
              className="flex items-start gap-2.5 rounded-2xl border border-border/70 bg-secondary/35 px-4 py-3 text-xs leading-6 text-foreground/90 sm:text-sm"
            >
              <CheckCircle2
                className="mt-1 size-4 shrink-0 text-brand"
                aria-hidden="true"
              />
              <span>{credential}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Highlights Grid */}
      <section className="mt-12" aria-label="ویژگی‌های تخصصی دکتر معتقدی">
        <div className="mb-6">
          <span className="text-xs font-semibold tracking-wide text-brand">
            رویکرد جراحی و تخصص
          </span>
          <h2 className="mt-1.5 text-xl font-extrabold text-foreground sm:text-2xl">
            چرا مراجعین دکتر بابک معتقدی را انتخاب می‌کنند؟
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {DOCTOR_HIGHLIGHTS.map((item, idx) => {
            const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
            return (
              <div
                key={item.title}
                className="rounded-3xl border border-border bg-card p-6 shadow-sm transition-colors hover:border-brand/45"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <Icon className="size-5" aria-hidden="true" />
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

      {/* Clinic Schedule & Location */}
      <section className="mt-12 grid gap-6 lg:grid-cols-12" aria-label="اطلاعات مطب">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm lg:col-span-7">
          <h2 className="text-lg font-extrabold text-foreground">
            نشانی و راه‌های ارتباطی مطب
          </h2>
          <p className="mt-2 flex items-start gap-2 text-sm leading-7 text-muted-foreground">
            <MapPin className="mt-1 size-4 shrink-0 text-brand" aria-hidden="true" />
            <span>{SITE_INFO.address}</span>
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {CLINIC_PHONES.map((phone) => (
              <a
                key={phone.href}
                href={phone.href}
                className="flex flex-col gap-1 rounded-2xl border border-border/80 bg-secondary/40 px-4 py-3 transition-colors hover:border-brand/50"
              >
                <span className="text-[11px] font-medium text-muted-foreground">
                  {phone.label}
                </span>
                <span
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground"
                >
                  <Phone className="size-3.5 text-brand" aria-hidden="true" />
                  <span>{phone.display}</span>
                </span>
              </a>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <a
              href={SITE_INFO.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 hover:text-brand"
            >
              مسیریابی گوگل‌مپ
            </a>
            <a
              href={SITE_INFO.neshanUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 hover:text-brand"
            >
              مسیریابی نشان
            </a>
            <a
              href={SITE_INFO.baladUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 hover:text-brand"
            >
              مسیریابی بلد
            </a>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center gap-2">
            <Clock className="size-5 text-brand" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-foreground">
              ساعات کاری مطب
            </h2>
          </div>
          <ul className="mt-4 divide-y divide-border/70">
            {CLINIC_SCHEDULE.map((item) => (
              <li
                key={item.day}
                className="flex items-center justify-between py-2.5 text-xs sm:text-sm"
              >
                <span className="font-semibold text-foreground">{item.day}</span>
                <span className="text-muted-foreground">{item.hours}</span>
              </li>
            ))}
          </ul>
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
              همین حالا نوبت ویزیت حضوری یا مشاوره آنلاین خود را ثبت کنید.
            </p>
          </div>
          <Link
            href="/consultation"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright sm:text-sm"
          >
            <CalendarCheck2 className="size-4 shrink-0" aria-hidden="true" />
            <span>گرفتن نوبت</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
