import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarCheck2, Check, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RHINOPLASTY_SERVICES } from "../data/landing-content";

const SERVICE_CARD_STYLES = [
  {
    cardHover:
      "hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/15",
    tag: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    checkBox:
      "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600",
  },
  {
    cardHover:
      "hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/15",
    tag: "border-indigo-200/80 bg-indigo-50 text-indigo-700",
    checkBox:
      "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80 group-hover:bg-indigo-600 group-hover:text-white group-hover:ring-indigo-600",
  },
  {
    cardHover:
      "hover:border-amber-300 hover:shadow-lg hover:shadow-amber-500/15",
    tag: "border-amber-200/80 bg-amber-50 text-amber-700",
    checkBox:
      "bg-amber-50 text-amber-600 ring-1 ring-amber-200/80 group-hover:bg-amber-500 group-hover:text-white group-hover:ring-amber-500",
  },
  {
    cardHover: "hover:border-rose-300 hover:shadow-lg hover:shadow-rose-500/15",
    tag: "border-rose-200/80 bg-rose-50 text-rose-700",
    checkBox:
      "bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 group-hover:bg-rose-600 group-hover:text-white group-hover:ring-rose-600",
  },
];

export function ServicesSection() {
  return (
    <section
      id="services"
      className="border-t border-border/80 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 text-xs font-semibold text-brand">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>خدمات و سبک‌های تخصصی</span>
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
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-16 size-48 rounded-full bg-brand-bright/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />
            <div className="relative grid grid-cols-3 gap-2.5">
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
            <div className="relative mt-4 flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-primary-foreground/85">
                طراحی اختصاصی متناسب با هر چهره
              </p>
              {/* <Link
                href="/consultation"
                className={cn(
                  buttonVariants({ variant: "secondary", size: "sm" }),
                  "h-8 shrink-0 whitespace-nowrap rounded-lg bg-brand px-3 text-xs font-semibold text-brand-foreground hover:bg-brand-bright"
                )}
              >
                <CalendarCheck2 className="size-3.5" />
                <span>مشاوره</span>
                <ArrowLeft className="size-3" />
              </Link> */}
              <a
                href="tel:+989919393800"
                className={cn(
                  buttonVariants({ variant: "secondary", size: "sm" }),
                  "h-8 shrink-0 whitespace-nowrap rounded-lg bg-brand px-3 text-xs font-semibold text-brand-foreground hover:bg-brand-bright"
                )}
              >
                <CalendarCheck2 className="size-3.5" />
                <span>تماس برای مشاوره</span>
                <ArrowLeft className="size-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {RHINOPLASTY_SERVICES.map((service, idx) => {
            const style =
              SERVICE_CARD_STYLES[idx % SERVICE_CARD_STYLES.length];
            return (
              <article
                key={service.id}
                className={cn(
                  "group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 sm:p-7",
                  style.cardHover
                )}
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
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold",
                        style.tag
                      )}
                    >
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
                        <span
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-200",
                            style.checkBox
                          )}
                        >
                          <Check className="size-3.5" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
