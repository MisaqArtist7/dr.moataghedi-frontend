"use client";

import { useState } from "react";
import { Phone, PhoneCall, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FLOATING_CONTACT_CHANNELS } from "../data/landing-content";
import type { ContactChannelKind } from "../types/landing.types";

function ChannelIcon({ kind }: { kind: ContactChannelKind }) {
  switch (kind) {
    case "telegram":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
          aria-hidden="true"
        >
          <path d="M21.5 4.5 2.8 11.7c-.8.3-.8 1.4 0 1.7l4.6 1.6 1.8 5.2c.2.6 1 .8 1.5.3l2.6-2.5 4.7 3.4c.6.4 1.5.1 1.7-.7l3-15.1c.2-.8-.6-1.5-1.2-1.1Z" />
          <path d="m7.4 15 10.1-7.4" />
        </svg>
      );
    case "bale":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
          aria-hidden="true"
        >
          <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3Z" />
          <path d="m8.8 12.2 2.1 2.1 4.4-4.4" />
        </svg>
      );
    case "instagram":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
          aria-hidden="true"
        >
          <rect width="18" height="18" x="3" y="3" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case "phone":
      return <PhoneCall className="size-5" aria-hidden="true" />;
  }
}

export function FloatingContactDial() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      dir="ltr"
      className="fixed bottom-5 left-5 z-50 sm:bottom-6 sm:left-6"
      onMouseLeave={() => setIsOpen(false)}
    >
      {/* Upward Speed-Dial Menu (positioned above trigger; pb-3 keeps hover bridge unbroken when open) */}
      <div
        role="menu"
        aria-label="راه‌های ارتباط سریع با کلینیک"
        className={cn(
          "absolute bottom-full left-0 flex flex-col items-start gap-2.5 pb-3 transition-all duration-200 ease-out",
          isOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        )}
      >
        {FLOATING_CONTACT_CHANNELS.map((channel, index) => (
          <a
            key={channel.id}
            href={channel.href}
            target={channel.external ? "_blank" : undefined}
            rel={channel.external ? "noopener noreferrer" : undefined}
            role="menuitem"
            tabIndex={isOpen ? 0 : -1}
            style={{
              transitionDelay: isOpen
                ? `${(FLOATING_CONTACT_CHANNELS.length - 1 - index) * 35}ms`
                : "0ms",
            }}
            className="group/item flex cursor-pointer items-center gap-2.5 transition-all duration-200"
          >
            {/* Circular Icon Button */}
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary shadow-md shadow-primary/10 transition-all duration-200 group-hover/item:scale-115 group-hover/item:border-brand group-hover/item:bg-brand group-hover/item:text-brand-foreground">
              <ChannelIcon kind={channel.id} />
            </span>

            {/* Label Pill (to the right of icon so it stays inside viewport on bottom-left) */}
            <span
              dir="rtl"
              className="origin-left whitespace-nowrap rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-md shadow-primary/10 transition-all duration-200 group-hover/item:scale-105 group-hover/item:border-brand/40 group-hover/item:text-brand"
            >
              {channel.label}
            </span>
          </a>
        ))}
      </div>

      {/* Main Floating Phone Button (hover trigger is strictly on the button itself) */}
      <button
        type="button"
        onMouseEnter={() => setIsOpen(true)}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="راه‌های ارتباطی و تماس با مطب"
        className="group relative flex size-14 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 ring-4 ring-brand/20 transition-all duration-200 hover:scale-105 hover:bg-brand hover:text-brand-foreground hover:ring-brand/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
      >
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 rounded-full bg-brand-bright/30 transition-opacity",
            isOpen ? "opacity-0" : "animate-ping opacity-75"
          )}
        />
        {isOpen ? (
          <X className="size-6 transition-transform duration-200" />
        ) : (
          <Phone className="size-6 transition-transform duration-200 group-hover:-rotate-12" />
        )}
      </button>
    </div>
  );
}
