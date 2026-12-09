"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface MarqueeCarouselProps {
  children: ReactNode;
  /** Auto-scroll speed in pixels per second (default: 36) */
  speed?: number;
  /** Fallback step in px when card width cannot be measured */
  stepPx?: number;
  /** Accessible label for the carousel region */
  ariaLabel: string;
  className?: string;
}

export function MarqueeCarousel({
  children,
  speed = 36,
  stepPx = 360,
  ariaLabel,
  className,
}: MarqueeCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const firstGroupRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);
  const isPausedUntilRef = useRef(0);
  const subPixelAccRef = useRef(0);

  const getGroupWidth = useCallback(() => {
    const group = firstGroupRef.current;
    if (group && group.offsetWidth > 0) {
      return group.offsetWidth;
    }
    const el = containerRef.current;
    return el ? el.scrollWidth / 2 : 0;
  }, []);

  const getCardStep = useCallback(() => {
    const group = firstGroupRef.current;
    const firstCard = group?.firstElementChild as HTMLElement | null;
    if (firstCard && firstCard.offsetWidth > 0) {
      // Card width + gap-6 (24px)
      return firstCard.offsetWidth + 24;
    }
    return stepPx;
  }, [stepPx]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Initialize in the middle copy so both left and right navigation work immediately
    const initGroupWidth = getGroupWidth();
    if (initGroupWidth > 0 && el.scrollLeft === 0) {
      el.scrollLeft = initGroupWidth;
    }

    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const groupWidth = getGroupWidth();
      if (
        groupWidth > 0 &&
        !isHoveredRef.current &&
        now >= isPausedUntilRef.current
      ) {
        // Move content left-to-right (decreasing scrollLeft in dir="ltr")
        subPixelAccRef.current += speed * dt;
        const delta = Math.trunc(subPixelAccRef.current);
        if (delta >= 1) {
          subPixelAccRef.current -= delta;
          el.scrollLeft -= delta;
          if (el.scrollLeft <= 0) {
            el.scrollLeft += groupWidth;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [getGroupWidth, speed]);

  const handleStep = useCallback(
    (direction: "prev" | "next") => {
      const el = containerRef.current;
      if (!el) return;

      const groupWidth = getGroupWidth();
      const step = getCardStep();
      const delta = direction === "next" ? -step : step;

      // Wrap seamlessly before smooth scrolling so we never hit the edge
      if (groupWidth > 0) {
        if (delta < 0 && el.scrollLeft + delta < 0) {
          el.scrollLeft += groupWidth;
        } else if (delta > 0 && el.scrollLeft + delta > groupWidth) {
          el.scrollLeft -= groupWidth;
        }
      }

      isPausedUntilRef.current = performance.now() + 700;
      el.scrollBy({ left: delta, behavior: "smooth" });
    },
    [getCardStep, getGroupWidth]
  );

  const handleScrollWrap = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const groupWidth = getGroupWidth();
    if (groupWidth <= 0) return;

    // Only wrap at hard boundaries during manual touch/wheel scroll
    if (el.scrollLeft <= 1) {
      el.scrollLeft += groupWidth;
    } else if (el.scrollLeft >= groupWidth * 2 - el.clientWidth - 1) {
      el.scrollLeft -= groupWidth;
    }
  }, [getGroupWidth]);

  return (
    <div
      dir="ltr"
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className={cn("relative w-full", className)}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      onTouchStart={() => {
        isPausedUntilRef.current = performance.now() + 2500;
      }}
    >
      {/* Soft Subtle Side Edge Fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-background/85 to-transparent sm:w-16"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-background/85 to-transparent sm:w-16"
      />

      {/* Previous / Next Navigation Buttons */}
      <button
        type="button"
        onClick={() => handleStep("next")}
        aria-label="اسلاید بعدی"
        className="absolute left-2 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-md backdrop-blur-xs transition-all hover:scale-105 hover:border-brand/50 hover:text-brand active:scale-95 sm:left-4 sm:size-11"
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => handleStep("prev")}
        aria-label="اسلاید قبلی"
        className="absolute right-2 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-md backdrop-blur-xs transition-all hover:scale-105 hover:border-brand/50 hover:text-brand active:scale-95 sm:right-4 sm:size-11"
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>

      {/* Scrollable Track */}
      <div
        ref={containerRef}
        onScroll={handleScrollWrap}
        className="flex w-full overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div
          ref={firstGroupRef}
          className="flex shrink-0 items-stretch gap-6 pr-6"
        >
          {children}
        </div>
        <div
          aria-hidden="true"
          className="flex shrink-0 items-stretch gap-6 pr-6"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
