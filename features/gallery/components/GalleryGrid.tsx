"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Camera, Clock, Eye, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { GALLERY_CASES, GALLERY_CATEGORIES } from "../data/gallery-content";
import {
  fetchGalleryCategories,
  fetchGalleryItems,
} from "../services/gallery.service";
import type {
  GalleryCaseItem,
  GalleryCategory,
  GalleryCategoryOption,
} from "../types/gallery.types";

function BeforeAfterVisual({
  item,
  large = false,
}: {
  item: GalleryCaseItem;
  large?: boolean;
}) {
  if (item.combinedImage) {
    return (
      <div
        className={cn(
          "relative overflow-hidden bg-secondary/70",
          large
            ? "aspect-[4/3] rounded-2xl border border-border"
            : "aspect-[4/3]"
        )}
      >
        <Image
          src={item.combinedImage}
          alt={`قبل و بعد — ${item.title}`}
          fill
          unoptimized={
            item.combinedImage.startsWith("http") ||
            item.combinedImage.startsWith("/uploads/")
          }
          sizes={
            large
              ? "(max-width: 768px) 100vw, 640px"
              : "(max-width: 768px) 100vw, 33vw"
          }
          className="object-cover object-top"
        />
        <span className="absolute right-2.5 top-2.5 rounded-lg bg-brand px-2.5 py-0.5 text-[11px] font-semibold text-brand-foreground shadow-xs">
          قبل و بعد
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-2 divide-x divide-x-reverse divide-border overflow-hidden bg-secondary/70",
        large
          ? "aspect-[4/3] rounded-2xl border border-border"
          : "aspect-[4/3]"
      )}
    >
      {/* Before Side */}
      <div className="relative flex flex-col items-center justify-center bg-secondary/80 p-4 text-center">
        {item.beforeImage ? (
          <Image
            src={item.beforeImage}
            alt={`${item.beforeLabel ?? "قبل از عمل"} — ${item.title}`}
            fill
            unoptimized={
              item.beforeImage.startsWith("http") ||
              item.beforeImage.startsWith("/uploads/")
            }
            sizes={
              large
                ? "(max-width: 768px) 50vw, 320px"
                : "(max-width: 768px) 50vw, 18vw"
            }
            className="object-cover object-center"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <span className="flex size-10 items-center justify-center rounded-full bg-card/90 text-muted-foreground shadow-xs">
              <Camera className="size-4.5" />
            </span>
            <span className="text-xs font-medium">تصویر قبل از عمل</span>
          </div>
        )}
        <span className="absolute right-2.5 top-2.5 rounded-lg bg-primary/85 px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground backdrop-blur-xs">
          {item.beforeLabel ?? "قبل"}
        </span>
      </div>

      {/* After Side */}
      <div className="relative flex flex-col items-center justify-center bg-brand-soft/65 p-4 text-center">
        {item.afterImage ? (
          <Image
            src={item.afterImage}
            alt={`${item.afterLabel ?? "بعد از عمل"} — ${item.title}`}
            fill
            unoptimized={
              item.afterImage.startsWith("http") ||
              item.afterImage.startsWith("/uploads/")
            }
            sizes={
              large
                ? "(max-width: 768px) 50vw, 320px"
                : "(max-width: 768px) 50vw, 18vw"
            }
            className="object-cover object-center"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-primary">
            <span className="flex size-10 items-center justify-center rounded-full bg-card/90 text-brand shadow-xs">
              <Sparkles className="size-4.5" />
            </span>
            <span className="text-xs font-medium">تصویر بعد از عمل</span>
          </div>
        )}
        <span className="absolute left-2.5 top-2.5 rounded-lg bg-brand px-2.5 py-0.5 text-[11px] font-semibold text-brand-foreground shadow-xs">
          {item.afterLabel ?? "بعد"}
        </span>
      </div>
    </div>
  );
}

export function GalleryGrid() {
  const [categories, setCategories] =
    useState<GalleryCategoryOption[]>(GALLERY_CATEGORIES);
  const [cases, setCases] = useState<GalleryCaseItem[]>(GALLERY_CASES);
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("all");
  const [selectedCase, setSelectedCase] = useState<GalleryCaseItem | null>(
    null
  );

  // Sync live published gallery items & categories from backend when available
  useEffect(() => {
    let cancelled = false;
    async function loadFromBackend() {
      try {
        const [remoteCategories, remoteItems] = await Promise.all([
          fetchGalleryCategories(),
          fetchGalleryItems({ page: 1, limit: 24 }),
        ]);
        if (cancelled) return;
        if (remoteItems.length > 0) {
          setCases(remoteItems);
          if (remoteCategories.length > 1) {
            setCategories(remoteCategories);
          }
        }
      } catch {
        // Keep local clinic showcase fallback when backend is offline
      }
    }
    void loadFromBackend();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredCases =
    activeCategory === "all"
      ? cases
      : cases.filter((item) => item.category === activeCategory);

  useEffect(() => {
    if (!selectedCase) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedCase(null);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedCase]);

  return (
    <div className="space-y-8">
      {/* Category Filter Bar */}
      <div
        role="tablist"
        aria-label="فیلتر دسته‌بندی نمونه کارها"
        className="flex flex-wrap items-center justify-center gap-2.5"
      >
        {categories.map((category) => {
          const isActive = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(category.id)}
              className={cn(
                "cursor-pointer rounded-xl border px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm",
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/15"
                  : "border-border bg-card text-foreground/85 hover:border-brand/50 hover:text-brand"
              )}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {/* Cases Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredCases.map((item) => (
          <article
            key={item.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-lg hover:shadow-primary/8"
          >
            <button
              type="button"
              onClick={() => setSelectedCase(item)}
              aria-label={`بزرگ‌نمایی و مشاهده جزئیات ${item.title}`}
              className="relative block w-full cursor-zoom-in text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
            >
              <BeforeAfterVisual item={item} />
            </button>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    {item.categoryLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                    <Clock className="size-3.5 text-brand" />
                    <span>{item.postOpTime}</span>
                  </span>
                </div>

                <h2 className="mt-3 text-base font-bold leading-snug text-foreground">
                  {item.title}
                </h2>
                <p className="mt-2 text-xs leading-6 text-muted-foreground">
                  {item.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-3.5">
                <span className="text-xs font-medium text-muted-foreground">
                  {item.noseType}
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedCase(item)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-brand transition-colors hover:text-primary"
                >
                  <Eye className="size-3.5" />
                  <span>مشاهده جزئیات</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Case Detail Modal */}
      {selectedCase ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-modal-title"
          onClick={() => setSelectedCase(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary/65 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-brand-soft px-3 py-0.5 text-xs font-semibold text-primary">
                    {selectedCase.categoryLabel}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {selectedCase.noseType} • {selectedCase.postOpTime}
                  </span>
                </div>
                <h3
                  id="gallery-modal-title"
                  className="mt-2 text-lg font-extrabold text-foreground"
                >
                  {selectedCase.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                aria-label="بستن جزئیات نمونه کار"
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:border-brand/50 hover:text-brand"
              >
                <X className="size-4.5" />
              </button>
            </div>

            <BeforeAfterVisual item={selectedCase} large />

            <p className="mt-5 text-sm font-medium leading-7 text-foreground/90">
              {selectedCase.summary}
            </p>
            {selectedCase.description ? (
              <p className="mt-3 whitespace-pre-line border-t border-border/70 pt-3 text-xs leading-7 text-muted-foreground sm:text-sm">
                {selectedCase.description}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
