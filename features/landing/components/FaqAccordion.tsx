"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { fetchPublicFaqs } from "@/features/panel/services/panel.service";
import { cn } from "@/lib/utils";
import type { FaqItem } from "../types/landing.types";

interface FaqAccordionItem extends FaqItem {
  tag?: string | null;
}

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
            tag: r.tag ?? r.category?.name ?? null,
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
      {displayItems.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-brand/45"
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-right text-sm font-bold text-foreground sm:px-6 sm:text-base"
            >
              <div className="flex flex-col items-start gap-1.5">
                {item.tag ? (
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    {item.tag}
                  </span>
                ) : null}
                <span>{item.question}</span>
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
                <div className="border-t border-border/70 px-5 pb-5 pt-4 text-sm leading-7 text-muted-foreground sm:px-6">
                  {item.answer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
