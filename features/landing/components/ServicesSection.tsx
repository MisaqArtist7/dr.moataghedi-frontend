import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarCheck2, Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RHINOPLASTY_SERVICES } from "../data/landing-content";

export function ServicesSection() {
  return (
    <section
      id="services"
      className="border-t border-border/80 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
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

          {/* Editorial Visual Banner Strip */}
          <div className="relative overflow-hidden rounded-3xl border border-border bg-primary p-5 text-primary-foreground shadow-lg shadow-primary/10 lg:col-span-5">
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { src: "/gallery/4.jpeg", alt: "نتیجه بینی طبیعی" },
                { src: "/gallery/7.jpeg", alt: "نتیجه نیم‌رخ بینی" },
                { src: "/gallery/9.jpeg", alt: "نتیجه سه‌رخ بینی" },
              ].map((img) => (
                <div
                  key={img.src}
                  className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-primary-foreground/15"
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="(max-width: 1024px) 30vw, 12vw"
                    className="object-cover object-top"
                  />
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-primary-foreground/85">
                طراحی اختصاصی متناسب با هر چهره
              </p>
              <Link
                href="/consultation"
                className={cn(
                  buttonVariants({ variant: "secondary", size: "sm" }),
                  "h-8 shrink-0 rounded-lg bg-brand px-3 text-xs font-semibold text-brand-foreground hover:bg-brand-bright"
                )}
              >
                <CalendarCheck2 className="size-3.5" />
                <span>مشاوره</span>
                <ArrowLeft className="size-3" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {RHINOPLASTY_SERVICES.map((service) => (
            <article
              key={service.id}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-lg hover:shadow-primary/8 sm:p-7"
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
