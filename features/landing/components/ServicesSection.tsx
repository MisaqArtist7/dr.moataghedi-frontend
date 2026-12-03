import { Check } from "lucide-react";
import { RHINOPLASTY_SERVICES } from "../data/landing-content";

export function ServicesSection() {
  return (
    <section
      id="services"
      className="border-t border-border/70 bg-card py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold tracking-wide text-brand">
            خدمات و سبک‌های تخصصی
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            انتخاب سبک جراحی متناسب با ساختار چهره شما
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
            در جلسه مشاوره، نوع پوست، استحکام غضروف و تناسب اجزای صورت بررسی
            می‌شود تا بهترین و ماندگارترین سبک برای شما پیشنهاد گردد.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {RHINOPLASTY_SERVICES.map((service) => (
            <article
              key={service.id}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-background/70 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:bg-card hover:shadow-lg hover:shadow-primary/5 sm:p-7"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-foreground">
                      {service.title}
                    </h3>
                    <p
                      dir="ltr"
                      className="mt-0.5 text-left text-xs font-medium text-muted-foreground"
                    >
                      {service.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-brand/25 bg-brand-soft px-3 py-1 text-xs font-medium text-primary">
                    {service.tag}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {service.description}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-border/80 pt-5">
                  {service.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm text-foreground/90"
                    >
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                        <Check className="size-3.5" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
