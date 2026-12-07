import Link from "next/link";
import { ArrowRight, CalendarCheck2, Camera, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GalleryGrid } from "./GalleryGrid";

export function GalleryPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-primary">
            <Camera className="size-3.5 text-brand" />
            <span>آرشیو تخصصی جراحی‌های کلینیک دکتر معتقدی</span>
          </span>
          <h1 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-foreground sm:text-4xl">
            گالری <span className="text-brand">قبل و بعد</span> جراحی زیبایی
            بینی
          </h1>
          <p className="mt-3 text-sm leading-8 text-muted-foreground sm:text-base">
            نمونه‌های جراحی طبیعی، نیمه‌فانتزی، ترمیمی و سپتورینوپلاستی را بر
            اساس سبک مورد نظر خود فیلتر و با کلیک روی هر مورد، با جزئیات بیشتر
            بررسی کنید.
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

      {/* Interactive Filterable Gallery */}
      <div className="mt-10">
        <GalleryGrid />
      </div>

      {/* Privacy Note + Consultation CTA */}
      <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-primary p-6 text-primary-foreground shadow-lg shadow-primary/10 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-start gap-3.5">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand-bright" />
          <div>
            <h2 className="text-base font-bold">
              انتشار تصاویر صرفاً با رضایت کتبی مراجعین
            </h2>
            <p className="mt-1 text-xs leading-6 text-primary-foreground/80 sm:text-sm">
              برای مشاهده نمونه‌های بیشتر متناسب با فرم بینی و نوع پوست خود،
              می‌توانید در جلسه مشاوره حضوری آرشیو کامل مطب را بررسی کنید.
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
          <span>رزرو مشاوره حضوری</span>
        </Link>
      </div>
    </div>
  );
}
