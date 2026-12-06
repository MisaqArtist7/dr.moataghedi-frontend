"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  CalendarCheck2,
  ChevronDown,
  ClipboardList,
  Clock,
  Droplets,
  Eye,
  FileText,
  HeartPulse,
  Moon,
  Pill,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Stethoscope,
  Tag,
  Utensils,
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
    glowClassName: string;
    badgeClassName: string;
  }>
> = {
  before: [
    {
      icon: Pill,
      cardClassName:
        "border-amber-400/35 bg-gradient-to-b from-amber-500/14 via-card/65 to-card/55 shadow-amber-500/8 hover:border-amber-400/60 hover:shadow-amber-500/15 dark:from-amber-400/14 dark:via-card/55 dark:to-card/40",
      glowClassName: "bg-amber-400/30",
      badgeClassName:
        "bg-gradient-to-br from-amber-400/25 to-orange-500/20 text-amber-600 shadow-amber-500/20 dark:text-amber-300",
    },
    {
      icon: Clock,
      cardClassName:
        "border-brand/35 bg-gradient-to-b from-brand/14 via-card/65 to-card/55 shadow-brand/8 hover:border-brand/60 hover:shadow-brand/15 dark:from-brand/18 dark:via-card/55 dark:to-card/40",
      glowClassName: "bg-brand/30",
      badgeClassName:
        "bg-gradient-to-br from-brand/25 to-brand-bright/20 text-brand shadow-brand/20",
    },
    {
      icon: Stethoscope,
      cardClassName:
        "border-indigo-400/35 bg-gradient-to-b from-indigo-500/14 via-card/65 to-card/55 shadow-indigo-500/8 hover:border-indigo-400/60 hover:shadow-indigo-500/15 dark:from-indigo-400/15 dark:via-card/55 dark:to-card/40",
      glowClassName: "bg-indigo-500/30",
      badgeClassName:
        "bg-gradient-to-br from-indigo-400/25 to-violet-500/20 text-indigo-600 shadow-indigo-500/20 dark:text-indigo-300",
    },
  ],
  after: [
    {
      icon: Moon,
      cardClassName:
        "border-indigo-400/35 bg-gradient-to-b from-indigo-500/14 via-card/65 to-card/55 shadow-indigo-500/8 hover:border-indigo-400/60 hover:shadow-indigo-500/15 dark:from-indigo-400/15 dark:via-card/55 dark:to-card/40",
      glowClassName: "bg-indigo-500/30",
      badgeClassName:
        "bg-gradient-to-br from-indigo-400/25 to-violet-500/20 text-indigo-600 shadow-indigo-500/20 dark:text-indigo-300",
    },
    {
      icon: Snowflake,
      cardClassName:
        "border-sky-400/35 bg-gradient-to-b from-sky-500/14 via-card/65 to-card/55 shadow-sky-500/8 hover:border-sky-400/60 hover:shadow-sky-500/15 dark:from-sky-400/15 dark:via-card/55 dark:to-card/40",
      glowClassName: "bg-sky-400/30",
      badgeClassName:
        "bg-gradient-to-br from-sky-400/25 to-cyan-500/20 text-sky-600 shadow-sky-500/20 dark:text-sky-300",
    },
    {
      icon: Droplets,
      cardClassName:
        "border-emerald-400/35 bg-gradient-to-b from-emerald-500/14 via-card/65 to-card/55 shadow-emerald-500/8 hover:border-emerald-400/60 hover:shadow-emerald-500/15 dark:from-emerald-400/15 dark:via-card/55 dark:to-card/40",
      glowClassName: "bg-emerald-400/30",
      badgeClassName:
        "bg-gradient-to-br from-emerald-400/25 to-teal-500/20 text-emerald-600 shadow-emerald-500/20 dark:text-emerald-300",
    },
  ],
};

const FALLBACK_TAG_PALETTE: Array<{
  icon: typeof Tag;
  className: string;
}> = [
  {
    icon: Pill,
    className: "border-amber-200/90 bg-amber-50 text-amber-700",
  },
  {
    icon: Sparkles,
    className: "border-rose-200/90 bg-rose-50 text-rose-700",
  },
  {
    icon: CalendarCheck2,
    className: "border-brand/25 bg-brand-soft text-brand",
  },
  {
    icon: FileText,
    className: "border-indigo-200/90 bg-indigo-50 text-indigo-700",
  },
  {
    icon: Activity,
    className: "border-emerald-200/90 bg-emerald-50 text-emerald-700",
  },
  {
    icon: Droplets,
    className: "border-sky-200/90 bg-sky-50 text-sky-700",
  },
];

function getCareTagVisual(label: string, index: number): {
  icon: typeof Tag;
  className: string;
} {
  if (label.includes("دارو") || label.includes("مکمل")) {
    return {
      icon: Pill,
      className: "border-amber-200/90 bg-amber-50 text-amber-700",
    };
  }
  if (label.includes("سبک زندگی")) {
    return {
      icon: Sparkles,
      className: "border-rose-200/90 bg-rose-50 text-rose-700",
    };
  }
  if (label.includes("روز جراحی")) {
    return {
      icon: CalendarCheck2,
      className: "border-brand/25 bg-brand-soft text-brand",
    };
  }
  if (label.includes("مدارک") || label.includes("آزمایش")) {
    return {
      icon: FileText,
      className: "border-indigo-200/90 bg-indigo-50 text-indigo-700",
    };
  }
  if (label.includes("سلامتی")) {
    return {
      icon: Activity,
      className: "border-emerald-200/90 bg-emerald-50 text-emerald-700",
    };
  }
  if (label.includes("تغذیه")) {
    return {
      icon: Utensils,
      className: "border-orange-200/90 bg-orange-50 text-orange-700",
    };
  }
  if (label.includes("خواب") || label.includes("ورم")) {
    return {
      icon: Moon,
      className: "border-violet-200/90 bg-violet-50 text-violet-700",
    };
  }
  if (label.includes("شستشو")) {
    return {
      icon: Droplets,
      className: "border-sky-200/90 bg-sky-50 text-sky-700",
    };
  }
  if (label.includes("حمام") || label.includes("ورزش") || label.includes("عینک")) {
    return {
      icon: HeartPulse,
      className: "border-cyan-200/90 bg-cyan-50 text-cyan-700",
    };
  }
  if (label.includes("اسپلینت") || label.includes("چسب")) {
    return {
      icon: ShieldCheck,
      className: "border-teal-200/90 bg-teal-50 text-teal-700",
    };
  }
  return FALLBACK_TAG_PALETTE[index % FALLBACK_TAG_PALETTE.length];
}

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
                "group relative flex cursor-pointer items-start gap-4 overflow-hidden rounded-2xl border p-5 text-right transition-all duration-300 sm:p-6",
                isSelected
                  ? "border-brand/50 bg-gradient-to-bl from-primary via-primary to-brand/85 text-primary-foreground shadow-xl shadow-primary/20"
                  : "border-border bg-card text-foreground shadow-sm shadow-primary/5 hover:border-brand/60 hover:shadow-md"
              )}
            >
              {isSelected ? (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-12 -top-12 size-40 rounded-full bg-brand-bright/30 blur-2xl"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-14 right-1/4 size-36 rounded-full bg-brand/30 blur-2xl"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        "radial-gradient(rgba(255,255,255,0.75) 1px, transparent 1px)",
                      backgroundSize: "16px 16px",
                    }}
                  />
                </>
              ) : null}

              <span
                className={cn(
                  "relative flex size-12 shrink-0 items-center justify-center rounded-xl transition-colors",
                  isSelected
                    ? "bg-brand text-brand-foreground shadow-sm ring-1 ring-white/25"
                    : "bg-brand-soft text-brand group-hover:bg-brand group-hover:text-brand-foreground"
                )}
              >
                <Icon className="size-6" />
              </span>

              <div className="relative flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold sm:text-lg">
                    {phase.shortTitle}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200",
                      isSelected
                        ? "bg-primary-foreground/15 text-primary-foreground group-hover:bg-brand group-hover:text-brand-foreground"
                        : "bg-secondary text-secondary-foreground group-hover:bg-brand group-hover:text-brand-foreground"
                    )}
                  >
                    <Eye className="size-3.5 animate-pulse" />
                    <span>مشاهده</span>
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
        {/* Golden Quick Tips Card (Modern Glassmorphism) */}
        <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card/70 p-5 shadow-md shadow-primary/5 backdrop-blur-md sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-brand/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 size-48 rounded-full bg-indigo-500/10 blur-3xl"
          />

          <div className="relative flex items-center gap-2.5 text-sm font-extrabold text-primary sm:text-base">
            <span className="flex size-8 items-center justify-center rounded-xl bg-brand-soft text-brand shadow-xs">
              <Stethoscope className="size-4.5" />
            </span>
            <span>{current.summaryTitle}</span>
          </div>

          <ul className="relative mt-5 grid gap-4 sm:grid-cols-3">
            {current.quickTips.map((tip, index) => {
              const visual =
                TIP_VISUALS[activePhase][index] ?? TIP_VISUALS[activePhase][0];
              const TipIcon = visual.icon;
              return (
                <li
                  key={tip}
                  className={cn(
                    "group relative flex flex-col items-center gap-3.5 overflow-hidden rounded-2xl border p-5 text-center text-xs font-medium leading-7 text-foreground/90 shadow-lg ring-1 ring-inset ring-white/50 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:ring-white/10 sm:p-6 sm:text-sm",
                    visual.cardClassName
                  )}
                >
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute -top-10 left-1/2 size-24 -translate-x-1/2 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-100",
                      visual.glowClassName
                    )}
                  />
                  <span
                    className={cn(
                      "relative flex size-14 items-center justify-center rounded-2xl shadow-md ring-1 ring-inset ring-white/60 backdrop-blur-sm transition-transform duration-300 group-hover:scale-105 dark:ring-white/15",
                      visual.badgeClassName
                    )}
                  >
                    <TipIcon className="size-7" />
                  </span>
                  <span className="relative text-center text-pretty">
                    {tip}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Questions & Answers Accordion */}
        <div className="space-y-3">
          {currentItems.map((item, index) => {
            const isOpen = openQuestionId === item.id;
            const tagVisual = getCareTagVisual(item.category, index);
            const TagIcon = tagVisual.icon;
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
                  <div className="flex flex-col items-start gap-2.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold shadow-2xs",
                        tagVisual.className
                      )}
                    >
                      <TagIcon className="size-3.5 shrink-0" />
                      <span>{item.category}</span>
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
      </div>
    </div>
  );
}
