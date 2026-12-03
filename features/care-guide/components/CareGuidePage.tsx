import Link from "next/link";
import { ArrowRight, CalendarCheck2, Info } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CareGuideTabs } from "./CareGuideTabs";

export function CareGuidePage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-primary">
            راهنمای مراجعین کلینیک دکتر معتقدی
          </span>
          <h1 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-foreground sm:text-4xl">
            مراقبت‌ها و سوالات{" "}
            <span className="text-brand">قبل و بعد از عمل بینی</span>
          </h1>
          <p className="mt-3 text-sm leading-8 text-muted-foreground sm:text-base">
            مرحله مورد نظر خود را انتخاب کنید تا پاسخ دقیق مهم‌ترین سوالات و
            نکات کاربردی برای داشتن یک جراحی ایمن و نقاهت آرام را ببینید.
          </p>
        </div>

        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-10 shrink-0 rounded-xl border-border bg-card px-4 text-xs font-semibold text-foreground sm:text-sm"
          )}
        >
          <ArrowRight className="size-4" />
          <span>صفحه اصلی</span>
        </Link>
      </div>

      <div className="mt-10">
        <CareGuideTabs />
      </div>

      {/* Medical Note + Consultation CTA */}
      <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-primary p-6 text-primary-foreground shadow-lg shadow-primary/10 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-start gap-3.5">
          <Info className="mt-0.5 size-5 shrink-0 text-brand-bright" />
          <div>
            <h2 className="text-base font-bold">
              سوال اختصاصی درباره شرایط خودتان دارید؟
            </h2>
            <p className="mt-1 text-xs leading-6 text-primary-foreground/80 sm:text-sm">
              این راهنما جهت آگاهی عمومی است؛ دستورالعمل نهایی هر مراجع بر اساس
              معاینه شخصی توسط دکتر معتقدی تعیین می‌شود.
            </p>
          </div>
        </div>

        <Link
          href="/#contact"
          className={cn(
            buttonVariants({ variant: "secondary", size: "lg" }),
            "h-11 shrink-0 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground hover:bg-brand-bright"
          )}
        >
          <CalendarCheck2 className="size-4" />
          <span>تماس و رزرو مشاوره</span>
        </Link>
      </div>
    </div>
  );
}
