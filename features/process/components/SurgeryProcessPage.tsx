import { Fragment } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  Camera,
  CheckCircle2,
  Clock,
  FlaskConical,
  HeartPulse,
  Hospital,
  Info,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { CLINIC_PHONES, SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import {
  SURGERY_PROCESS_HERO,
  SURGERY_PROCESS_STEPS,
} from "../data/process-content";
import type {
  ProcessIconName,
  ProcessNotice,
} from "../types/process.types";

function StepIcon({
  name,
  className,
}: {
  name: ProcessIconName;
  className?: string;
}) {
  switch (name) {
    case "age":
      return <UserCheck className={className} aria-hidden="true" />;
    case "consultation":
      return <CalendarCheck2 className={className} aria-hidden="true" />;
    case "labs":
      return <FlaskConical className={className} aria-hidden="true" />;
    case "imaging":
      return <Camera className={className} aria-hidden="true" />;
    case "surgery":
      return <Hospital className={className} aria-hidden="true" />;
    case "recovery":
      return <HeartPulse className={className} aria-hidden="true" />;
  }
}

function NoticeIcon({ tone }: { tone: ProcessNotice["tone"] }) {
  switch (tone) {
    case "warning":
      return <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />;
    case "success":
      return <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />;
    case "info":
      return <Info className="size-4 shrink-0" aria-hidden="true" />;
  }
}

const NOTICE_STYLES: Record<ProcessNotice["tone"], string> = {
  info: "border-brand/25 bg-brand/5 text-foreground [&_.notice-icon]:text-brand",
  warning:
    "border-amber-500/30 bg-amber-500/10 text-foreground [&_.notice-icon]:text-amber-600 dark:[&_.notice-icon]:text-amber-400",
  success:
    "border-emerald-500/30 bg-emerald-500/10 text-foreground [&_.notice-icon]:text-emerald-600 dark:[&_.notice-icon]:text-emerald-400",
};

export function SurgeryProcessPage() {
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
              <Sparkles className="size-3.5" />
              <span>{SURGERY_PROCESS_HERO.badge}</span>
            </span>

            <h1 className="text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl lg:text-4xl">
              {SURGERY_PROCESS_HERO.titlePrefix}{" "}
              <span className="text-brand-bright">
                {SURGERY_PROCESS_HERO.titleHighlight}
              </span>
            </h1>

            <p className="text-xs leading-7 text-primary-foreground/85 sm:text-sm sm:leading-8">
              {SURGERY_PROCESS_HERO.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/consultation"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright sm:text-sm"
              >
                <CalendarCheck2 className="size-4" />
                <span>رزرو نوبت آنلاین یا حضوری</span>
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

          {/* Quick Key Facts Card */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 shadow-lg ring-1 ring-inset ring-white/15 backdrop-blur-md">
              <div className="rounded-xl bg-white/10 p-3">
                <span className="text-[11px] font-medium text-primary-foreground/75">
                  شرایط سنی
                </span>
                <p className="mt-1 text-xs font-extrabold text-white sm:text-sm">
                  ۱۷ تا ۶۵ سال
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <span className="text-[11px] font-medium text-primary-foreground/75">
                  رزرو ویزیت
                </span>
                <p className="mt-1 text-xs font-extrabold text-white sm:text-sm">
                  آنلاین و حضوری
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <span className="text-[11px] font-medium text-primary-foreground/75">
                  ارسال عکس
                </span>
                <p className="mt-1 text-xs font-extrabold text-brand-bright sm:text-sm">
                  خودکار از مرکز
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <span className="text-[11px] font-medium text-primary-foreground/75">
                  ناشتایی روز عمل
                </span>
                <p className="mt-1 flex items-center gap-1 text-xs font-extrabold text-amber-200 sm:text-sm">
                  <Clock className="size-3.5 shrink-0" />
                  <span>۸ ساعت قبل</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Navigation Strip */}
      <nav
        aria-label="فهرست مراحل عمل"
        className="mt-8 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-border bg-card p-3 shadow-sm"
      >
        {SURGERY_PROCESS_STEPS.map((step, index) => (
          <Fragment key={step.id}>
            <a
              href={`#${step.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-secondary/70 px-3 py-1.5 text-xs font-semibold text-foreground/85 transition-colors hover:bg-brand/15 hover:text-brand"
            >
              <span className="inline-flex size-5 items-center justify-center rounded-md bg-primary text-[10px] font-bold text-primary-foreground">
                {step.stepNumber}
              </span>
              <span>{step.title.split("(")[0].trim()}</span>
            </a>
            {index === 3 && (
              <span
                aria-hidden="true"
                className="-my-1 hidden h-0 basis-full lg:block"
              />
            )}
          </Fragment>
        ))}
      </nav>

      {/* Tree-Style Step-by-Step Timeline */}
      <section className="relative mt-12" aria-label="جزئیات مراحل عمل">
        {/* Vertical Tree Trunk */}
        <div
          aria-hidden="true"
          className="absolute bottom-6 right-5 top-0 w-0.5 bg-gradient-to-b from-brand via-brand/45 to-border lg:right-1/2 lg:translate-x-1/2"
        />

        {/* Tree Root Badge */}
        <div className="relative mb-8 flex items-center pr-14 lg:justify-center lg:pr-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-card px-4 py-1.5 text-xs font-bold text-brand shadow-sm">
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span>شروع مسیر جراحی بینی</span>
          </span>
        </div>

        <div className="space-y-8 lg:space-y-10">
          {SURGERY_PROCESS_STEPS.map((step, index) => {
            const isRightBranch = index % 2 === 0;

            return (
              <div
                key={step.id}
                className="relative grid grid-cols-1 lg:grid-cols-2 lg:gap-16"
              >
                {/* Trunk Node */}
                <div
                  aria-hidden="true"
                  className="absolute right-5 top-7 z-10 flex size-11 translate-x-1/2 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md ring-4 ring-background lg:right-1/2"
                >
                  <StepIcon name={step.icon} className="size-5 text-brand-bright" />
                </div>

                {/* Mobile Horizontal Branch */}
                <div
                  aria-hidden="true"
                  className="absolute right-5 top-12 h-0.5 w-9 bg-brand/45 lg:hidden"
                />

                {/* Desktop Horizontal Branch */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute top-12 hidden h-0.5 w-8 bg-brand/45 lg:block",
                    isRightBranch ? "left-1/2" : "right-1/2"
                  )}
                />

                <div
                  className={cn(
                    "pr-14 lg:pr-0",
                    isRightBranch ? "lg:col-start-1" : "lg:col-start-2"
                  )}
                >
                  <article
                    id={step.id}
                    className="scroll-mt-24 rounded-3xl border border-border bg-card p-5 shadow-sm transition-all hover:border-brand/45 hover:shadow-md sm:p-6"
                  >
                    {/* Header */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-lg bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
                        مرحله {step.stepNumber}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        {step.subtitle}
                      </span>
                    </div>

                    <h2 className="mt-2 text-base font-extrabold text-foreground sm:text-lg">
                      {step.title}
                    </h2>

                    {/* Summary */}
                    <p className="mt-3 text-xs leading-7 text-muted-foreground sm:text-sm sm:leading-7">
                      {step.summary}
                    </p>

                    {/* Highlights */}
                    {step.highlights && step.highlights.length > 0 && (
                      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                        {step.highlights.map((item) => (
                          <div
                            key={item.label}
                            className="flex flex-col gap-0.5 rounded-2xl border border-border/80 bg-secondary/40 px-3.5 py-2.5"
                          >
                            <span className="text-[11px] font-medium text-muted-foreground">
                              {item.label}
                            </span>
                            <span className="text-xs font-bold text-foreground">
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Sub-branch Checklist */}
                    <ul className="mt-4 space-y-2.5 border-r-2 border-brand/25 pr-3.5">
                      {step.checklist.map((point) => (
                        <li
                          key={point}
                          className="relative flex items-start gap-2 text-xs leading-6 text-foreground/90 sm:text-sm"
                        >
                          <CheckCircle2
                            className="mt-1 size-4 shrink-0 text-brand"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Contextual Notice */}
                    {step.notice && (
                      <div
                        className={cn(
                          "mt-4 flex items-start gap-3 rounded-2xl border p-3.5",
                          NOTICE_STYLES[step.notice.tone]
                        )}
                      >
                        <span className="notice-icon mt-0.5">
                          <NoticeIcon tone={step.notice.tone} />
                        </span>
                        <div className="space-y-1">
                          <p className="text-xs font-bold sm:text-sm">
                            {step.notice.title}
                          </p>
                          <p className="text-xs leading-6 text-muted-foreground">
                            {step.notice.description}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    {step.actions && step.actions.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        {step.actions.map((action) => (
                          <Link
                            key={action.href}
                            href={action.href}
                            className={cn(
                              "inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors",
                              action.variant === "primary"
                                ? "bg-brand text-brand-foreground shadow-sm hover:bg-brand-bright"
                                : "border border-border bg-background text-foreground hover:border-brand/50 hover:text-brand"
                            )}
                          >
                            <span>{action.label}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </article>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Clinic Contact & Booking CTA */}
      <section className="relative mt-12 overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-xl shadow-primary/15 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 size-56 rounded-full bg-brand-bright/25 blur-3xl"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-primary-foreground sm:text-xl">
              آماده شروع مرحله اول و ثبت نوبت هستید؟
            </h2>
            <p className="max-w-2xl text-xs leading-7 text-primary-foreground/80 sm:text-sm">
              می‌توانید همین حالا درخواست ویزیت حضوری یا مشاوره آنلاین خود را
              ثبت کنید یا با پذیرش مطب تماس بگیرید.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-primary-foreground/75">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-brand-bright" aria-hidden="true" />
                <span>{SITE_INFO.address}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-brand-bright" aria-hidden="true" />
                <span>{SITE_INFO.hours}</span>
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row sm:items-center">
            <Link
              href="/consultation"
              className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright sm:text-sm"
            >
              <CalendarCheck2 className="size-4 shrink-0" />
              <span>گرفتن نوبت</span>
            </Link>
            {CLINIC_PHONES[0] && (
              <a
                href={CLINIC_PHONES[0].href}
                className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 px-4 text-xs font-bold text-primary-foreground backdrop-blur-sm transition-colors hover:bg-primary-foreground/20 sm:text-sm"
              >
                <Phone className="size-4 shrink-0 text-brand-bright" />
                <span dir="ltr">{CLINIC_PHONES[0].display}</span>
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
