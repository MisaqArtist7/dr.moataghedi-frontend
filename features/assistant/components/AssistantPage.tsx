import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { AssistantChat } from "./AssistantChat";

export function AssistantPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5 text-brand" />
            <span>دستیار هوشمند کلینیک {SITE_INFO.doctorName}</span>
          </span>
          <h1 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-foreground sm:text-4xl">
            پاسخ فوری به سوالات شما با{" "}
            <span className="text-brand">دستیار هوشمند</span>
          </h1>
          <p className="mt-2.5 text-sm leading-8 text-muted-foreground sm:text-base">
            سوال مورد نظر خود را از لیست موضوعات تاییدشده انتخاب کنید و دکمه
            ارسال را بزنید تا راهنمایی دقیق کلینیک را دریافت نمایید.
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

      <div className="mt-8">
        <AssistantChat />
      </div>
    </div>
  );
}
