import Link from "next/link";
import { ArrowLeft, Bot, CircleHelp } from "lucide-react";
import { FAQ_ITEMS } from "../data/landing-content";
import { FaqAccordion } from "./FaqAccordion";

export function FaqSection() {
  return (
    <section
      id="faq"
      className="border-t border-border/80 bg-secondary/45 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 text-xs font-semibold text-brand">
            <CircleHelp className="size-3.5" aria-hidden="true" />
            <span>پاسخ به پرسش‌های پرتکرار</span>
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            سوالات متداول پیش از جراحی بینی
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
            پاسخ مهم‌ترین سوالاتی که مراجعین پیش از رزرو نوبت مشاوره می‌پرسند.
          </p>
        </div>

        <div className="mt-10">
          <FaqAccordion items={FAQ_ITEMS} />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/care-guide"
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright sm:text-sm"
          >
            <span>مشاهده همه سوالات و مراقبت‌های عمل</span>
            <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
          </Link>
          <Link
            href="/assistant"
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand sm:text-sm"
          >
            <Bot className="size-4 shrink-0 text-brand" aria-hidden="true" />
            <span>پرسش از دستیار هوشمند</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
