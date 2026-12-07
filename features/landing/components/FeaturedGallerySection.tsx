"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Images, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  fetchGalleryItems,
  GALLERY_CASES,
  type GalleryCaseItem,
} from "@/features/gallery";
import { cn } from "@/lib/utils";

const FALLBACK_GALLERY_ITEMS = GALLERY_CASES.slice(-6).reverse();

export function FeaturedGallerySection() {
  const [items, setItems] = useState<GalleryCaseItem[]>(FALLBACK_GALLERY_ITEMS);

  useEffect(() => {
    let cancelled = false;
    async function loadFeatured() {
      try {
        const featuredItems = await fetchGalleryItems({
          page: 1,
          limit: 6,
          featured: true,
        });
        if (!cancelled && featuredItems.length > 0) {
          setItems(featuredItems.slice(0, 6));
          return;
        }
        const latestItems = await fetchGalleryItems({ page: 1, limit: 6 });
        if (!cancelled && latestItems.length > 0) {
          setItems(latestItems.slice(0, 6));
        }
      } catch {
        // Keep local showcase fallback when backend is offline
      }
    }
    void loadFeatured();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="overflow-hidden border-t border-border/80 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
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
      </div>

      {/* Continuous Left-to-Right Marquee Slider */}
      <div dir="ltr" className="relative mt-10 w-full overflow-hidden">
        {/* Soft Subtle Side Edge Fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-background/70 to-transparent sm:w-14"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-background/70 to-transparent sm:w-14"
        />

        <div className="animate-marquee-ltr flex w-max py-2 hover:[animation-play-state:paused]">
          {[0, 1].map((groupIndex) => (
            <div
              key={groupIndex}
              aria-hidden={groupIndex === 1 ? true : undefined}
              className="flex shrink-0 gap-6 pr-6"
            >
              {items.map((item) => {
                const combinedSrc = item.combinedImage;
                const beforeSrc = item.beforeImage ?? "/gallery/3.jpeg";
                const afterSrc = item.afterImage ?? "/gallery/4.jpeg";

                return (
                  <Link
                    key={`${groupIndex}-${item.id}`}
                    href="/gallery"
                    dir="rtl"
                    tabIndex={groupIndex === 1 ? -1 : undefined}
                    className="group w-[300px] shrink-0 overflow-hidden rounded-3xl border border-border bg-card shadow-sm shadow-primary/5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/50 hover:shadow-xl hover:shadow-primary/10 sm:w-[350px]"
                  >
                    {combinedSrc ? (
                      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                        <Image
                          src={combinedSrc}
                          alt={item.title}
                          fill
                          unoptimized={
                            combinedSrc.startsWith("http") ||
                            combinedSrc.startsWith("/uploads/")
                          }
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
                            src={beforeSrc}
                            alt={`قبل از عمل — ${item.title}`}
                            fill
                            unoptimized={
                              beforeSrc.startsWith("http") ||
                              beforeSrc.startsWith("/uploads/")
                            }
                            sizes="(max-width: 640px) 150px, 175px"
                            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute right-2.5 top-2.5 rounded-lg bg-primary/85 px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground backdrop-blur-xs">
                            {item.beforeLabel ?? "قبل"}
                          </span>
                        </div>
                        <div className="relative overflow-hidden">
                          <Image
                            src={afterSrc}
                            alt={`بعد از عمل — ${item.title}`}
                            fill
                            unoptimized={
                              afterSrc.startsWith("http") ||
                              afterSrc.startsWith("/uploads/")
                            }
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
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 flex justify-center px-5">
        <Link
          href="/gallery"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "h-11 shrink-0 whitespace-nowrap rounded-xl bg-brand px-6 text-xs font-bold text-brand-foreground shadow-sm hover:bg-brand-bright sm:text-sm"
          )}
        >
          <Images className="size-4" />
          <span>مشاهده گالری کامل</span>
          <ArrowLeft className="size-4" />
        </Link>
      </div>
    </section>
  );
}
