import { FAQ_ITEMS } from "../data/landing-content";
import { FaqAccordion } from "./FaqAccordion";

export function FaqSection() {
  return (
    <section
      id="faq"
      className="border-t border-border/80 bg-secondary/45 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-semibold tracking-wide text-brand">
            پاسخ به پرسش‌های پرتکرار
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            سوالات متداول پیش از جراحی بینی
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
            پاسخ مهم‌ترین سوالاتی که مراجعین پیش از رزرو نوبت مشاوره می‌پرسند.
          </p>
        </div>

        <div className="mt-10">
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </div>
    </section>
  );
}
