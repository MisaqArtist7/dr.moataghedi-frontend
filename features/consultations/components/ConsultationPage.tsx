import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, MapPin, MessageSquarePlus, Phone } from "lucide-react";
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
            <span className="text-brand">نوبت ویزیت حضوری و آنلاین</span>
          </h1>
          <p className="mt-3 text-sm leading-8 text-muted-foreground sm:text-base">
            نوع ویزیت (حضوری در مطب تهران یا ویزیت آنلاین) را انتخاب کنید،
            فرم مربوطه را ثبت نمایید و با کد پیگیری وضعیت نوبت خود را دنبال کنید.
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

          {/* Direct Support Ticket Link Card */}
          <div className="rounded-3xl border border-brand/25 bg-card p-6 shadow-sm shadow-primary/5">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <MessageSquarePlus className="size-5" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-foreground">
                  سوال اختصاصی قبل از رزرو مشاوره دارید؟
                </h2>
                <p className="mt-1 text-xs leading-6 text-muted-foreground">
                  می‌توانید تیکت پشتیبانی ارسال کنید تا تیم پزشکی و منشی مطب
                  به‌صورت مستقیم در پنل کاربری شما پاسخ دهند.
                </p>
              </div>
            </div>

            <Link
              href="/support"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "mt-4 h-10 w-full rounded-xl bg-brand text-xs font-bold text-brand-foreground hover:bg-brand-bright"
              )}
            >
              <span>ارسال تیکت و گفتگو با کلینیک</span>
              <ArrowLeft className="size-3.5" />
            </Link>
          </div>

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
