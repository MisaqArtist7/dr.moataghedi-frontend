import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Loader2, MapPin, Phone, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CLINIC_PHONES, SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { SupportQuestionForm } from "./SupportQuestionForm";

export function SupportPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5 text-brand" />
            <span>پشتیبانی و ارتباط مستقیم با مطب</span>
          </span>
          <h1 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-foreground sm:text-4xl">
            تماس با منشی مطب و{" "}
            <span className="text-brand">ارسال سوال اختصاصی</span>
          </h1>
          <p className="mt-3 text-sm leading-8 text-muted-foreground sm:text-base">
            اگر پاسخ سوال خود را در دستیار هوشمند پیدا نکردید، می‌توانید مستقیم
            با شماره‌های مطب تماس بگیرید یا سوال خود را ارسال کنید تا پاسخ آن در
            پنل کاربری شما ثبت شود.
          </p>
        </div>

        <Link
          href="/assistant"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-10 shrink-0 rounded-xl border-border bg-card px-4 text-xs font-semibold text-foreground sm:text-sm"
          )}
        >
          <ArrowRight className="size-4" />
          <span>بازگشت به دستیار هوشمند</span>
        </Link>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Form Area */}
        <div className="lg:col-span-7">
          <Suspense
            fallback={
              <div className="flex min-h-72 items-center justify-center rounded-3xl border border-border bg-card p-8">
                <Loader2 className="size-6 animate-spin text-brand" />
              </div>
            }
          >
            <SupportQuestionForm />
          </Suspense>
        </div>

        {/* Direct Clinic & Secretary Contact Card */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-border bg-primary p-6 text-primary-foreground shadow-lg shadow-primary/10 sm:p-7">
            <h2 className="text-base font-extrabold">
              شماره‌های تماس مطب و منشی
            </h2>
            <p className="mt-1.5 text-xs leading-6 text-primary-foreground/80">
              در ساعات پاسخگویی مطب می‌توانید به‌صورت مستقیم تماس بگیرید:
            </p>

            <div className="mt-5 space-y-2.5">
              {CLINIC_PHONES.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 px-4 py-3 transition-colors hover:border-brand-bright hover:bg-brand hover:text-brand-foreground"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold">
                    <Phone className="size-4 text-brand-bright" />
                    <span>{item.label}</span>
                  </span>
                  <span dir="ltr" className="font-mono text-sm font-extrabold">
                    {item.display}
                  </span>
                </a>
              ))}
            </div>

            <div className="mt-6 space-y-3 border-t border-primary-foreground/15 pt-5 text-xs leading-6 text-primary-foreground/85">
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-brand-bright" />
                <span>{SITE_INFO.hours}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-bright" />
                <span>{SITE_INFO.address}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
