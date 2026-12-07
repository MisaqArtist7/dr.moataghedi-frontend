import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { JOURNEY_STEPS } from "../data/landing-content";

export function ProcessSection() {
  return (
    <section
      id="process"
      className="border-y border-border/80 bg-secondary/50 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold tracking-wide text-brand">
            مسیر شفاف درمان
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            از اولین جلسه مشاوره تا تثبیت نتیجه نهایی
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
            تمامی مراحل با برنامه‌ریزی دقیق، شفافیت کامل و همراهی تیم پزشکی
            انجام می‌شود تا با آرامش خاطر تصمیم بگیرید.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {JOURNEY_STEPS.map((item) => (
            <div
              key={item.step}
              className="relative flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm shadow-primary/5 transition-colors hover:border-brand/45"
            >
              <span className="inline-flex w-fit items-center justify-center rounded-xl bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">
                مرحله {item.step}
              </span>
              <h3 className="mt-5 text-base font-bold text-foreground">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/process"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:text-sm"
          >
            <span>مشاهده راهنمای کامل مراحل عمل (سن، آزمایش، عکس و روز جراحی)</span>
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
