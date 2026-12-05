import Link from "next/link";
import { ArrowRight, Clock, MapPin, Phone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CLINIC_PHONES, SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { ConsultationForm } from "./ConsultationForm";
import { ConsultationTracker } from "./ConsultationTracker";

export function ConsultationPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-primary">
            نوبت‌دهی آنلاین کلینیک {SITE_INFO.doctorName}
          </span>
          <h1 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-foreground sm:text-4xl">
            رزرو و پیگیری{" "}
            <span className="text-brand">نوبت مشاوره جراحی بینی</span>
          </h1>
          <p className="mt-3 text-sm leading-8 text-muted-foreground sm:text-base">
            درخواست مشاوره حضوری در مطب تهران یا مشاوره آنلاین را ثبت کنید و با
            کد پیگیری وضعیت نوبت خود را مشاهده نمایید.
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

      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <ConsultationForm />
        </div>

        <div className="space-y-6 lg:col-span-5">
          <ConsultationTracker />

          <div className="rounded-3xl border border-border bg-primary p-6 text-primary-foreground shadow-sm">
            <h2 className="text-base font-bold">اطلاعات پذیرش مطب</h2>
            <div className="mt-4 space-y-3 text-xs leading-6 text-primary-foreground/85">
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-brand-bright" />
                <span>{SITE_INFO.hours}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-bright" />
                <span>{SITE_INFO.address}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="mt-1 size-4 shrink-0 text-brand-bright" />
                <div className="flex flex-wrap gap-2">
                  {CLINIC_PHONES.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      dir="ltr"
                      title={item.label}
                      className="rounded-lg bg-primary-foreground/10 px-2.5 py-1 font-bold text-primary-foreground transition-colors hover:bg-brand hover:text-brand-foreground"
                    >
                      {item.display}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
