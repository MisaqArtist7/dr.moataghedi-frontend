import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  BookOpen,
  Globe,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  ScanFace,
  Stethoscope,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CLINIC_INFO,
  DOCTOR_CREDENTIALS,
  DOCTOR_HIGHLIGHTS,
} from "../data/landing-content";

const HIGHLIGHT_ICONS = [Stethoscope, ScanFace, Award, HeartHandshake];

const CREDENTIAL_ICONS = [
  Award,
  HeartPulse,
  GraduationCap,
  BadgeCheck,
  Globe,
  BookOpen,
];

const CARD_ACCENT_STYLES = [
  {
    cardHover:
      "hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/15",
    iconBox:
      "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600",
    pillBox: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80",
  },
  {
    cardHover:
      "hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/15",
    iconBox:
      "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80 group-hover:bg-indigo-600 group-hover:text-white group-hover:ring-indigo-600",
    pillBox: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80",
  },
  {
    cardHover:
      "hover:border-amber-300 hover:shadow-lg hover:shadow-amber-500/15",
    iconBox:
      "bg-amber-50 text-amber-600 ring-1 ring-amber-200/80 group-hover:bg-amber-500 group-hover:text-white group-hover:ring-amber-500",
    pillBox: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/80",
  },
  {
    cardHover: "hover:border-rose-300 hover:shadow-lg hover:shadow-rose-500/15",
    iconBox:
      "bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 group-hover:bg-rose-600 group-hover:text-white group-hover:ring-rose-600",
    pillBox: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/80",
  },
  {
    cardHover: "hover:border-sky-300 hover:shadow-lg hover:shadow-sky-500/15",
    iconBox:
      "bg-sky-50 text-sky-600 ring-1 ring-sky-200/80 group-hover:bg-sky-600 group-hover:text-white group-hover:ring-sky-600",
    pillBox: "bg-sky-50 text-sky-600 ring-1 ring-sky-200/80",
  },
  {
    cardHover:
      "hover:border-violet-300 hover:shadow-lg hover:shadow-violet-500/15",
    iconBox:
      "bg-violet-50 text-violet-600 ring-1 ring-violet-200/80 group-hover:bg-violet-600 group-hover:text-white group-hover:ring-violet-600",
    pillBox: "bg-violet-50 text-violet-600 ring-1 ring-violet-200/80",
  },
];

export function AboutDoctorSection() {
  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 text-xs font-semibold text-brand">
            <Stethoscope className="size-3.5" aria-hidden="true" />
            <span>درباره پزشک و سوابق علمی</span>
          </span>
          <h2 className="mt-3 text-2xl font-extrabold leading-snug tracking-tight text-foreground sm:text-3xl">
            {CLINIC_INFO.doctorName}
          </h2>
          <p className="mt-1.5 text-sm font-semibold text-brand">
            {CLINIC_INFO.specialty}
          </p>

          <p className="mt-4 text-sm leading-8 text-muted-foreground sm:text-base">
            {CLINIC_INFO.doctorName}، فوق تخصص جراحی پلاستیک، ترمیمی و سوختگی در
            تهران هستند. ایشان عضو انجمن جراحان پلاستیک ایران و انجمن زیبایی
            آمریکا بوده و سابقه استادیاری در دانشگاه علوم پزشکی بابل را دارند.
            تجربه و دقت جراحی ایشان در هر دو نوع بینی استخوانی و گوشتی — به‌ویژه
            تمرکز تخصصی بر{" "}
            <strong className="font-semibold text-foreground">
              جراحی بینی‌های گوشتی و ترمیمی
            </strong>{" "}
            — باعث شده مراجعین با اطمینان خاطر ایشان را انتخاب کنند.
          </p>

          <div className="mt-5">
            <Link
              href="/about"
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-border bg-card px-4 text-xs font-bold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand sm:text-sm"
            >
              <span>مشاهده صفحه کامل درباره دکتر</span>
              <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          {/* Credentials Card */}
          <div className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5">
            <div className="flex items-center gap-2 text-sm font-bold text-primary">
              <GraduationCap className="size-4.5 text-brand" />
              <span>گواهینامه‌ها و افتخارات علمی</span>
            </div>
            <ul className="mt-4 space-y-2.5">
              {DOCTOR_CREDENTIALS.map((credential, idx) => {
                const CredentialIcon =
                  CREDENTIAL_ICONS[idx % CREDENTIAL_ICONS.length];
                const accent =
                  CARD_ACCENT_STYLES[idx % CARD_ACCENT_STYLES.length];
                return (
                  <li
                    key={credential}
                    className="flex items-center gap-2.5 text-xs leading-6 text-foreground/90 sm:text-sm"
                  >
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-lg",
                        accent.pillBox
                      )}
                    >
                      <CredentialIcon className="size-3.5" aria-hidden="true" />
                    </span>
                    <span>{credential}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          {DOCTOR_HIGHLIGHTS.map((item, idx) => {
            const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
            const accent = CARD_ACCENT_STYLES[idx % CARD_ACCENT_STYLES.length];
            return (
              <div
                key={item.title}
                className={cn(
                  "group rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5",
                  accent.cardHover
                )}
              >
                <span
                  className={cn(
                    "flex size-14 items-center justify-center rounded-2xl transition-colors duration-200",
                    accent.iconBox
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
      </div>
    </section>
  );
}
