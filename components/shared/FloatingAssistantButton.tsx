"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Sparkles } from "lucide-react";

export function FloatingAssistantButton() {
  const pathname = usePathname();

  // Hide the floating launcher when already on the assistant page
  if (pathname === "/assistant" || pathname.startsWith("/assistant/")) {
    return null;
  }

  return (
    <Link
      href="/assistant"
      aria-label="باز کردن دستیار هوشمند کلینیک"
      className="animate-assistant-float group fixed bottom-5 right-5 z-50 inline-flex h-13 cursor-pointer items-center gap-2.5 rounded-full bg-brand px-4 text-brand-foreground shadow-lg shadow-primary/20 ring-4 ring-brand/20 transition-all duration-200 hover:scale-105 hover:bg-brand-bright hover:ring-brand/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring sm:bottom-6 sm:right-6 sm:px-5"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 animate-pulse rounded-full bg-brand/35 blur-md"
      />
      <span className="relative flex size-8 items-center justify-center rounded-full bg-brand-foreground/15">
        <Bot className="animate-bot-wiggle size-4.5 transition-transform duration-200 group-hover:scale-110" />
        <Sparkles
          aria-hidden="true"
          className="absolute -right-1 -top-1 size-3 animate-pulse text-brand-foreground"
        />
      </span>
      <span className="text-xs font-extrabold sm:text-sm">دستیار هوشمند</span>
    </Link>
  );
}
