"use client";

import { useEffect, useState } from "react";
import {
  ChevronDown,
  ClipboardList,
  Clock,
  Droplets,
  HeartPulse,
  Moon,
  Pill,
  Snowflake,
  Stethoscope,
} from "lucide-react";
import {
  fetchPublicFaqs,
  type AdminFaqItem,
} from "@/features/panel/services/panel.service";
import { cn } from "@/lib/utils";
import { CARE_GUIDE_CONTENT } from "../data/care-guide-content";
import type { CarePhase, CareQaItem } from "../types/care-guide.types";

const PHASE_OPTIONS: {
  id: CarePhase;
  icon: typeof ClipboardList;
}[] = [
  { id: "before", icon: ClipboardList },
  { id: "after", icon: HeartPulse },
];

const TIP_VISUALS: Record<
  CarePhase,
  Array<{
    icon: typeof Stethoscope;
    cardClassName: string;
    badgeClassName: string;
  }>
> = {
  before: [
    {
      icon: Pill,
      cardClassName:
        "border-amber-500/30 bg-amber-50/90 dark:bg-amber-950/35",
      badgeClassName: "bg-amber-500/18 text-amber-600 dark:text-amber-400",
    },
    {
      icon: Clock,
      cardClassName: "border-brand/30 bg-brand-soft/85 dark:bg-brand-soft/60",
      badgeClassName: "bg-brand/15 text-brand",
    },
    {
      icon: Stethoscope,
      cardClassName:
        "border-indigo-500/30 bg-indigo-50/90 dark:bg-indigo-950/35",
      badgeClassName: "bg-indigo-500/18 text-indigo-600 dark:text-indigo-400",
    },
  ],
  after: [
    {
      icon: Moon,
      cardClassName:
        "border-indigo-500/30 bg-indigo-50/90 dark:bg-indigo-950/35",
      badgeClassName: "bg-indigo-500/18 text-indigo-600 dark:text-indigo-400",
    },
    {
      icon: Snowflake,
      cardClassName: "border-sky-500/30 bg-sky-50/90 dark:bg-sky-950/35",
      badgeClassName: "bg-sky-500/18 text-sky-600 dark:text-sky-400",
    },
    {
      icon: Droplets,
      cardClassName:
        "border-emerald-500/30 bg-emerald-50/90 dark:bg-emerald-950/35",
      badgeClassName:
        "bg-emerald-500/18 text-emerald-600 dark:text-emerald-400",
    },
  ],
};

function mapDbFaqToCareQaItem(row: AdminFaqItem): CareQaItem {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    category: row.tag?.trim() || row.category?.name || "مراقبت‌های جراحی",
  };
}

export function CareGuideTabs() {
  const [activePhase, setActivePhase] = useState<CarePhase>("before");
  const [dbFaqs, setDbFaqs] = useState<AdminFaqItem[]>([]);
  const [openQuestionId, setOpenQuestionId] = useState<string | null>(
    CARE_GUIDE_CONTENT.before.items[0]?.id ?? null
  );

  useEffect(() => {
    let cancelled = false;
    fetchPublicFaqs()
      .then((rows) => {
        if (!cancelled) {
          setDbFaqs(rows);
          const beforeRows = rows.filter((r) => r.phase === "BEFORE_SURGERY");
          if (beforeRows.length > 0) {
            setOpenQuestionId(beforeRows[0].id);
          }
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const beforeDbItems = dbFaqs
    .filter((r) => r.phase === "BEFORE_SURGERY")
    .map(mapDbFaqToCareQaItem);
  const afterDbItems = dbFaqs
    .filter((r) => r.phase === "AFTER_SURGERY")
    .map(mapDbFaqToCareQaItem);

  const itemsByPhase: Record<CarePhase, CareQaItem[]> = {
    before:
      beforeDbItems.length > 0
        ? beforeDbItems
        : CARE_GUIDE_CONTENT.before.items,
    after:
      afterDbItems.length > 0 ? afterDbItems : CARE_GUIDE_CONTENT.after.items,
  };

  const current = CARE_GUIDE_CONTENT[activePhase];
  const currentItems = itemsByPhase[activePhase];

  function handleSelectPhase(phase: CarePhase) {
    setActivePhase(phase);
    setOpenQuestionId(itemsByPhase[phase][0]?.id ?? null);
  }

  return (
    <div className="space-y-8">
      {/* Two-Option Phase Switcher (Before / After Surgery) */}
      <div
        role="tablist"
        aria-label="انتخاب مرحله مراقبت‌های عمل بینی"
        className="grid gap-4 sm:grid-cols-2"
      >
        {PHASE_OPTIONS.map(({ id, icon: Icon }) => {
          const phase = CARE_GUIDE_CONTENT[id];
          const isSelected = activePhase === id;

          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`panel-${id}`}
              id={`tab-${id}`}
              onClick={() => handleSelectPhase(id)}
              className={cn(
                "group flex cursor-pointer items-start gap-4 rounded-2xl border p-5 text-right transition-all duration-200 sm:p-6",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/15"
                  : "border-border bg-card text-foreground shadow-sm shadow-primary/5 hover:border-brand/60 hover:shadow-md"
              )}
            >
              <span
                className={cn(
                  "flex size-12 shrink-0 items-center justify-center rounded-xl transition-colors",
                  isSelected
                    ? "bg-brand text-brand-foreground"
                    : "bg-brand-soft text-brand group-hover:bg-brand group-hover:text-brand-foreground"
                )}
              >
                <Icon className="size-6" />
              </span>

              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold sm:text-lg">
                    {phase.shortTitle}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-medium",
                      isSelected
                        ? "bg-primary-foreground/15 text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    )}
                  >
                    {itemsByPhase[id].length} سوال
                  </span>
                </div>
                <p
                  className={cn(
                    "mt-1.5 text-xs leading-6 sm:text-sm",
                    isSelected
                      ? "text-primary-foreground/80"
                      : "text-muted-foreground"
                  )}
                >
                  {phase.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Phase Content Panel */}
      <div
        role="tabpanel"
        id={`panel-${activePhase}`}
        aria-labelledby={`tab-${activePhase}`}
        className="space-y-6"
      >
        {/* Golden Quick Tips Card */}
        <div className="rounded-2xl border border-brand/25 bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-primary">
            <Stethoscope className="size-4 text-brand" />
            <span>{current.summaryTitle}</span>
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {current.quickTips.map((tip, index) => {
              const visual =
                TIP_VISUALS[activePhase][index] ?? TIP_VISUALS[activePhase][0];
              const TipIcon = visual.icon;
              return (
                <li
                  key={tip}
                  className={cn(
                    "flex flex-col items-center gap-3.5 rounded-2xl border p-4 text-center text-xs leading-6 text-foreground/90 sm:p-5 sm:text-sm",
                    visual.cardClassName
                  )}
                >
                  <span
                    className={cn(
                      "flex size-14 items-center justify-center rounded-2xl",
                      visual.badgeClassName
                    )}
                  >
                    <TipIcon className="size-7" />
                  </span>
                  <span className="text-center text-pretty">{tip}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Questions & Answers Accordion */}
        <div className="space-y-3">
          {currentItems.map((item) => {
            const isOpen = openQuestionId === item.id;
            return (
              <div
                key={item.id}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-card shadow-sm shadow-primary/5 transition-colors",
                  isOpen ? "border-brand/55" : "border-border hover:border-brand/35"
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpenQuestionId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4.5 text-right sm:px-6"
                >
                  <div className="flex flex-col items-start gap-1.5">
                    <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      {item.category}
                    </span>
                    <span className="text-sm font-bold text-foreground sm:text-base">
                      {item.question}
                    </span>
                  </div>

                  <ChevronDown
                    className={cn(
                      "size-5 shrink-0 text-muted-foreground transition-transform duration-200",
                      isOpen && "rotate-180 text-brand"
                    )}
                  />
                </button>

                {isOpen ? (
                  <div className="border-t border-border/70 bg-background/40 px-5 pb-5 pt-4 text-sm leading-8 text-muted-foreground sm:px-6">
                    {item.answer}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
