import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Images, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { GALLERY_CASES } from "@/features/gallery";
import { cn } from "@/lib/utils";

const LATEST_GALLERY_ITEMS = GALLERY_CASES.slice(-6).reverse();

export function FeaturedGallerySection() {
  return (
    <section className="overflow-hidden border-t border-border/80 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 text-xs font-semibold text-brand">
              <Sparkles className="size-3.5" />
              <span>نتایج واقعی مراجعین</span>
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              برگزیده نمونه کارهای قبل و بعد جراحی بینی
            </h2>
            <p className="mt-2.5 text-sm leading-7 text-muted-foreground sm:text-base">
              مقایسه واقعی فرم بینی پیش از جراحی و پس از بهبودی در مطب دکتر
              بابک معتقدی.
            </p>
          </div>

          <Link
            href="/gallery"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-11 shrink-0 whitespace-nowrap rounded-xl bg-brand px-5 text-xs font-semibold text-brand-foreground shadow-xs hover:bg-brand-bright sm:text-sm"
            )}
          >
            <Images className="size-4" />
            <span>مشاهده گالری کامل</span>
            <ArrowLeft className="size-4" />
          </Link>
        </div>
      </div>

      {/* Continuous Left-to-Right Marquee Slider */}
      <div dir="ltr" className="relative mt-10 w-full overflow-hidden">
        {/* Soft Dark Edge Vignettes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-primary/45 via-primary/15 to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-primary/45 via-primary/15 to-transparent sm:w-24"
        />

        <div className="animate-marquee-ltr flex w-max py-2 hover:[animation-play-state:paused]">
          {[0, 1].map((groupIndex) => (
            <div
              key={groupIndex}
              aria-hidden={groupIndex === 1 ? true : undefined}
              className="flex shrink-0 gap-6 pr-6"
            >
              {LATEST_GALLERY_ITEMS.map((item) => (
                <Link
                  key={`${groupIndex}-${item.id}`}
                  href="/gallery"
                  dir="rtl"
                  tabIndex={groupIndex === 1 ? -1 : undefined}
                  className="group w-[300px] shrink-0 overflow-hidden rounded-3xl border border-border bg-card shadow-sm shadow-primary/5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-xl hover:shadow-primary/10 sm:w-[350px]"
                >
                  {item.combinedImage ? (
                    <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                      <Image
                        src={item.combinedImage}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 300px, 350px"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute right-2.5 top-2.5 rounded-lg bg-primary/85 px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground backdrop-blur-xs">
                        قبل و بعد
                      </span>
                    </div>
                  ) : (
                    <div className="grid aspect-[4/3] grid-cols-2 divide-x divide-x-reverse divide-border overflow-hidden bg-secondary">
                      <div className="relative overflow-hidden">
                        <Image
                          src={item.beforeImage ?? "/gallery/3.jpeg"}
                          alt={`قبل از عمل — ${item.title}`}
                          fill
                          sizes="(max-width: 640px) 150px, 175px"
                          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute right-2.5 top-2.5 rounded-lg bg-primary/85 px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground backdrop-blur-xs">
                          {item.beforeLabel ?? "قبل"}
                        </span>
                      </div>
                      <div className="relative overflow-hidden">
                        <Image
                          src={item.afterImage ?? "/gallery/4.jpeg"}
                          alt={`بعد از عمل — ${item.title}`}
                          fill
                          sizes="(max-width: 640px) 150px, 175px"
                          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute left-2.5 top-2.5 rounded-lg bg-brand px-2.5 py-0.5 text-[11px] font-semibold text-brand-foreground shadow-xs">
                          {item.afterLabel ?? "بعد"}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 px-5 py-4">
                    <h3 className="truncate text-sm font-bold text-foreground transition-colors group-hover:text-brand">
                      {item.title}
                    </h3>
                    <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      {item.noseType}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
