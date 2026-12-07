import Link from "next/link";
import { ArrowLeft, Images, MessageSquareQuote, Quote, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { TESTIMONIALS } from "../data/landing-content";

const TESTIMONIAL_STYLES = [
  {
    cardHover:
      "hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/15",
    quoteBox:
      "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600",
    avatar: "bg-emerald-100 text-emerald-700",
  },
  {
    cardHover:
      "hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/15",
    quoteBox:
      "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80 group-hover:bg-indigo-600 group-hover:text-white group-hover:ring-indigo-600",
    avatar: "bg-indigo-100 text-indigo-700",
  },
  {
    cardHover:
      "hover:border-amber-300 hover:shadow-lg hover:shadow-amber-500/15",
    quoteBox:
      "bg-amber-50 text-amber-600 ring-1 ring-amber-200/80 group-hover:bg-amber-500 group-hover:text-white group-hover:ring-amber-500",
    avatar: "bg-amber-100 text-amber-700",
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 text-xs font-semibold text-brand">
              <MessageSquareQuote className="size-3.5" aria-hidden="true" />
              <span>تجربه مراجعین</span>
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              صدای مراجعینی که با آرامش نتیجه را تجربه کرده‌اند
            </h2>
          </div>

          <Link
            href="/gallery"
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand"
          >
            <Images className="size-4 text-brand" />
            <span>مشاهده گالری نمونه کارها</span>
            <ArrowLeft className="size-3.5" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => {
            const style = TESTIMONIAL_STYLES[idx % TESTIMONIAL_STYLES.length];
            const initial = item.patientName.trim().charAt(0) || "م";

            return (
              <figure
                key={item.id}
                className={cn(
                  "group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5",
                  style.cardHover
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        "flex size-10 items-center justify-center rounded-2xl transition-colors duration-200",
                        style.quoteBox
                      )}
                    >
                      <Quote className="size-5" aria-hidden="true" />
                    </span>

                    <div
                      className="flex items-center gap-0.5 text-amber-400"
                      aria-label="امتیاز ۵ از ۵"
                    >
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          className="size-3.5 fill-current"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>

                  <blockquote className="mt-4 text-sm leading-7 text-foreground/90">
                    «{item.quote}»
                  </blockquote>
                </div>

                <figcaption className="mt-6 flex items-center gap-3 border-t border-border/80 pt-4">
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold",
                      style.avatar
                    )}
                    aria-hidden="true"
                  >
                    {initial}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {item.patientName}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.procedure} • {item.timeframe}
                    </p>
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
