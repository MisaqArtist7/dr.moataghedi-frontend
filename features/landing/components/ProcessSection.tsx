import Link from "next/link";
import {
  ArrowLeft,
  CalendarCheck2,
  FlaskConical,
  HeartPulse,
  Hospital,
  ListChecks,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { JOURNEY_STEPS } from "../data/landing-content";

const PROCESS_ICONS = [
  CalendarCheck2,
  FlaskConical,
  Hospital,
  HeartPulse,
];

const PROCESS_STYLES = [
  {
    cardHover:
      "hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/15",
    iconBox:
      "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600",
    stepBadge: "bg-emerald-600 text-white",
  },
  {
    cardHover:
      "hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/15",
    iconBox:
      "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80 group-hover:bg-indigo-600 group-hover:text-white group-hover:ring-indigo-600",
    stepBadge: "bg-indigo-600 text-white",
  },
  {
    cardHover:
      "hover:border-amber-300 hover:shadow-lg hover:shadow-amber-500/15",
    iconBox:
      "bg-amber-50 text-amber-600 ring-1 ring-amber-200/80 group-hover:bg-amber-500 group-hover:text-white group-hover:ring-amber-500",
    stepBadge: "bg-amber-500 text-white",
  },
  {
    cardHover: "hover:border-rose-300 hover:shadow-lg hover:shadow-rose-500/15",
    iconBox:
      "bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 group-hover:bg-rose-600 group-hover:text-white group-hover:ring-rose-600",
    stepBadge: "bg-rose-600 text-white",
  },
];

export function ProcessSection() {
  return (
    <section
      id="process"
      className="border-y border-border/80 bg-secondary/50 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 text-xs font-semibold text-brand">
            <ListChecks className="size-3.5" aria-hidden="true" />
            <span>مسیر شفاف درمان</span>
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            از اولین جلسه مشاوره تا تثبیت نتیجه نهایی
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
            تمامی مراحل با برنامه‌ریزی دقیق، شفافیت کامل و همراهی تیم پزشکی
            انجام می‌شود تا با آرامش خاطر تصمیم بگیرید.
          </p>
        </div>

        <div className="relative mt-14">
          {/* Desktop Horizontal Connector Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 top-12 hidden h-0.5 bg-gradient-to-l from-emerald-300/60 via-indigo-300/60 to-rose-300/60 lg:block"
          />

          <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STEPS.map((item, idx) => {
              const Icon = PROCESS_ICONS[idx % PROCESS_ICONS.length];
              const style = PROCESS_STYLES[idx % PROCESS_STYLES.length];
              return (
                <div
                  key={item.step}
                  className={cn(
                    "group relative flex flex-col rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5",
                    style.cardHover
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        "flex size-12 items-center justify-center rounded-2xl transition-colors duration-200",
                        style.iconBox
                      )}
                    >
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center justify-center rounded-xl px-3 py-1 text-xs font-bold shadow-xs",
                        style.stepBadge
                      )}
                    >
                      مرحله {item.step}
                    </span>
                  </div>

                  <h3 className="mt-5 text-base font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/process"
            className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright sm:text-sm"
          >
            <span>مشاهده راهنمای کامل مراحل عمل</span>
            <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
