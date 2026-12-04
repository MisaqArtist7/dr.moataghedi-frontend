"use client";

import { ArrowUp } from "lucide-react";

export function ScrollToTopButton() {
  function handleScrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      aria-label="بازگشت به بالای صفحه"
      title="بازگشت به بالا"
      className="group inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 px-3.5 py-2 text-xs font-semibold text-primary-foreground transition-all duration-200 hover:border-brand-bright hover:bg-brand hover:text-brand-foreground dark:border-border dark:bg-background/70 dark:text-foreground dark:hover:border-brand dark:hover:bg-brand dark:hover:text-brand-foreground"
    >
      <ArrowUp className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
      <span>بازگشت به بالا</span>
    </button>
  );
}
