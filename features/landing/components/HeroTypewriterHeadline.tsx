"use client";

import { useEffect, useState } from "react";

const PREFIX = "جراحی زیبایی بینی با تکیه بر ";
const HIGHLIGHT = "تناسب طبیعی چهره";
const SUFFIX = " و تنفس سالم";
const FULL_TEXT = `${PREFIX}${HIGHLIGHT}${SUFFIX}`;

export function HeroTypewriterHeadline() {
  const [cursor, setCursor] = useState(0);
  const isDone = cursor >= FULL_TEXT.length;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCursor((prev) => {
        if (prev >= FULL_TEXT.length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 38);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const prefixEnd = PREFIX.length;
  const highlightEnd = prefixEnd + HIGHLIGHT.length;

  const visiblePrefix = FULL_TEXT.slice(0, Math.min(cursor, prefixEnd));
  const visibleHighlight =
    cursor > prefixEnd
      ? FULL_TEXT.slice(prefixEnd, Math.min(cursor, highlightEnd))
      : "";
  const visibleSuffix =
    cursor > highlightEnd ? FULL_TEXT.slice(highlightEnd, cursor) : "";

  return (
    <h1
      aria-label={FULL_TEXT}
      className="relative mt-6 text-3xl font-extrabold leading-[1.35] tracking-tight text-foreground sm:text-4xl lg:text-5xl lg:leading-[1.28]"
    >
      {/* Invisible full-text sizer to lock exact height & line wrapping from frame 0 */}
      <span aria-hidden="true" className="invisible select-none">
        {PREFIX}
        <span className="underline decoration-2 underline-offset-8">
          {HIGHLIGHT}
        </span>
        {SUFFIX}
      </span>

      {/* Live typing overlay */}
      <span aria-hidden="true" className="absolute inset-0">
        {visiblePrefix}
        {visibleHighlight ? (
          <span className="text-brand underline decoration-brand-bright/50 decoration-2 underline-offset-8">
            {visibleHighlight}
          </span>
        ) : null}
        {visibleSuffix}
        {!isDone ? (
          <span className="mr-1 inline-block h-[0.9em] w-0.5 animate-pulse rounded-xs bg-brand align-middle" />
        ) : null}
      </span>
    </h1>
  );
}
