"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck2,
  ChevronDown,
  FileText,
  HeartPulse,
  Pill,
  Sparkles,
  Tag,
} from "lucide-react";
import { fetchPublicFaqs } from "@/features/panel/services/panel.service";
import { cn } from "@/lib/utils";
import type { FaqItem } from "../types/landing.types";

interface FaqAccordionItem extends FaqItem {
  tag?: string | null;
}

const FAQ_TAG_STYLES: Array<{ icon: typeof Tag; className: string }> = [
  { icon: Sparkles, className: "border-brand/25 bg-brand-soft text-brand" },
  { icon: Pill, className: "border-amber-200/90 bg-amber-50 text-amber-700" },
  {
    icon: CalendarCheck2,
    className: "border-indigo-200/90 bg-indigo-50 text-indigo-700",
  },
  {
    icon: HeartPulse,
    className: "border-rose-200/90 bg-rose-50 text-rose-700",
  },
  {
    icon: FileText,
    className: "border-emerald-200/90 bg-emerald-50 text-emerald-700",
  },
  { icon: Tag, className: "border-sky-200/90 bg-sky-50 text-sky-700" },
];

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [displayItems, setDisplayItems] = useState<FaqAccordionItem[]>(items);
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    let cancelled = false;
    fetchPublicFaqs("GENERAL")
      .then((rows) => {
        if (!cancelled && rows.length > 0) {
          const mapped: FaqAccordionItem[] = rows.map((r) => ({
            id: r.id,
            question: r.question,
            answer: r.answer,
            tag: r.tag?.trim() || r.category?.name || "سوالات متداول",
          }));
          setDisplayItems(mapped);
          setOpenId(mapped[0]?.id ?? null);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-3">
      {displayItems.map((item, index) => {
        const isOpen = openId === item.id;
        const tagStyle = FAQ_TAG_STYLES[index % FAQ_TAG_STYLES.length];
        const TagIcon = tagStyle.icon;
        return (
          <div
            key={item.id}
            className={cn(
              "overflow-hidden rounded-2xl border bg-card shadow-sm shadow-primary/5 transition-colors",
              isOpen
                ? "border-brand/55"
                : "border-border hover:border-brand/35"
            )}
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4.5 text-right sm:px-6"
            >
              <div className="flex flex-col items-start gap-2.5">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold shadow-2xs",
                    tagStyle.className
                  )}
                >
                  <TagIcon className="size-3.5 shrink-0" />
                  <span>{item.tag?.trim() || "سوالات متداول"}</span>
                </span>
                <span className="text-sm font-bold text-foreground sm:text-base">
                  {item.question}
                </span>
              </div>
              <ChevronDown
                className={cn(
                  "size-5 shrink-0 text-muted-foreground transition-transform duration-300 ease-out",
                  isOpen && "rotate-180 text-brand"
                )}
              />
            </button>

            <div
              aria-hidden={!isOpen}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-350 ease-out",
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <div className="border-t border-border/60 bg-card px-5 pb-6 pt-4 sm:px-6">
                  <p className="border-r-3 border-r-brand/40 pr-4 text-sm font-normal leading-8 text-foreground/90 sm:text-[15px] sm:leading-8">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
