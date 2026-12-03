import Link from "next/link";
import { ArrowLeft, Images, Quote } from "lucide-react";
import { TESTIMONIALS } from "../data/landing-content";

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <span className="text-xs font-semibold tracking-wide text-brand">
              تجربه مراجعین
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              صدای مراجعینی که با آرامش نتیجه را تجربه کرده‌اند
            </h2>
          </div>

          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand"
          >
            <Images className="size-4 text-brand" />
            <span>مشاهده گالری نمونه کارها</span>
            <ArrowLeft className="size-3.5" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <figure
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <div>
                <Quote className="size-6 text-brand/70" />
                <blockquote className="mt-4 text-sm leading-7 text-foreground/90">
                  «{item.quote}»
                </blockquote>
              </div>

              <figcaption className="mt-6 border-t border-border/80 pt-4">
                <p className="text-sm font-bold text-foreground">
                  {item.patientName}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {item.procedure} • {item.timeframe}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
