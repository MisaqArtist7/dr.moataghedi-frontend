"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  LayoutDashboard,
  Loader2,
  LockKeyhole,
  LogIn,
  MessageSquarePlus,
  SendHorizontal,
  ShieldCheck,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  getPanelLabelForRole,
  getPanelRouteForRole,
  isStaffRole,
  ROLE_LABELS,
  useAuth,
} from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { supportQuestionSchema } from "../schemas/support.schemas";
import { submitSupportQuestion } from "../services/support.service";
import type {
  SupportQuestionFormInput,
  SupportQuestionItem,
  SupportQuestionPayload,
} from "../types/support.types";

export function SupportQuestionForm() {
  const { user, isLoading } = useAuth();
  const [submitted, setSubmitted] = useState<SupportQuestionItem | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SupportQuestionFormInput, unknown, SupportQuestionPayload>({
    resolver: zodResolver(supportQuestionSchema),
    defaultValues: {
      subject: "",
      question: "",
    },
  });

  async function onSubmit(data: SupportQuestionPayload) {
    if (!user) return;
    setServerError(null);
    try {
      const created = await submitSupportQuestion(data, {
        id: user.id,
        fullName: user.fullName,
        phone: user.phone,
      });
      setSubmitted(created);
      reset();
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : "ارسال سوال با خطا مواجه شد. لطفاً مجدداً تلاش کنید."
      );
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-3xl border border-border bg-card p-8">
        <Loader2 className="size-6 animate-spin text-brand" />
      </div>
    );
  }

  // Must be logged in to submit a question so the user can view the admin's reply in /dashboard
  if (!user) {
    return (
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <LockKeyhole className="size-6" />
          </span>
          <div>
            <span className="inline-flex rounded-full bg-brand-soft px-3 py-0.5 text-xs font-semibold text-primary">
              نیاز به ورود به حساب کاربری
            </span>
            <h2 className="mt-2.5 text-lg font-extrabold text-foreground sm:text-xl">
              برای ارسال سوال ابتدا وارد حساب کاربری شوید
            </h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              به دلیل اینکه پاسخ کارشناس و تیم پزشکی به‌صورت اختصاصی داخل{" "}
              <strong className="font-semibold text-foreground">
                پنل کاربری شما
              </strong>{" "}
              ثبت و نمایش داده می‌شود، برای ارسال سوال لازم است با شماره موبایل
              خود وارد یا ثبت‌نام کنید.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-11 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground hover:bg-brand-bright"
                )}
              >
                <LogIn className="size-4" />
                <span>ورود یا ثبت‌نام با شماره موبایل</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Staff (Admin / Secretary) answer questions in their panel rather than submitting as patients
  if (isStaffRole(user.role)) {
    const panelHref = getPanelRouteForRole(user.role);
    const panelLabel = getPanelLabelForRole(user.role);
    return (
      <div className="rounded-3xl border border-brand/30 bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
        <div className="flex items-start gap-3.5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <ShieldCheck className="size-6" />
          </span>
          <div>
            <span className="inline-flex rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
              {ROLE_LABELS[user.role]}
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-foreground">
              پاسخگویی به سوالات مراجعین در {panelLabel}
            </h2>
            <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
              شما با نقش {ROLE_LABELS[user.role]} وارد شده‌اید. برای مشاهده و
              پاسخ به سوالات ارسال‌شده توسط مراجعین، وارد {panelLabel} شوید.
            </p>
            <Link
              href={panelHref}
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "mt-5 h-11 rounded-xl px-5 text-sm font-semibold"
              )}
            >
              <LayoutDashboard className="size-4" />
              <span>رفتن به {panelLabel}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="rounded-3xl border border-brand/35 bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
        <div className="flex items-start gap-3.5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-status-completed-soft text-status-completed">
            <CheckCircle2 className="size-6" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-foreground sm:text-xl">
              سوال شما با موفقیت برای تیم کلینیک ارسال شد
            </h2>
            <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
              پاسخ تیم پزشکی پس از بررسی در بخش «سوالات و پاسخ‌های من» داخل پنل
              کاربری شما نمایش داده می‌شود.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-border bg-background/70 p-4 text-sm">
          <p className="font-bold text-foreground">{submitted.subject}</p>
          <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
            {submitted.question}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-11 rounded-xl px-5 text-sm font-semibold"
            )}
          >
            <LayoutDashboard className="size-4" />
            <span>مشاهده وضعیت در پنل کاربری</span>
          </Link>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setSubmitted(null)}
            className="h-11 cursor-pointer rounded-xl"
          >
            ارسال سوال جدید
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <MessageSquarePlus className="size-5" />
        </span>
        <div>
          <h2 className="text-lg font-extrabold text-foreground sm:text-xl">
            سوال خود را برای تیم کلینیک بنویسید
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            پاسخ ادمین و تیم پزشکی در پنل کاربری شما ثبت و نمایش داده می‌شود
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="space-y-1.5">
          <label
            htmlFor="support-subject"
            className="block text-sm font-semibold text-foreground"
          >
            عنوان سوال *
          </label>
          <input
            id="support-subject"
            type="text"
            placeholder="مثلاً: سوال درباره عمل ترمیمی بینی گوشتی"
            aria-invalid={Boolean(errors.subject)}
            className={cn(
              "h-11 w-full rounded-xl border bg-background/60 px-3.5 text-sm text-foreground outline-none transition-colors focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
              errors.subject ? "border-destructive" : "border-input"
            )}
            {...register("subject")}
          />
          {errors.subject ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.subject.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="support-question"
            className="block text-sm font-semibold text-foreground"
          >
            متن کامل سوال شما *
          </label>
          <textarea
            id="support-question"
            rows={5}
            placeholder="سوال خود را با جزئیات کامل بنویسید تا پاسخ دقیق‌تری دریافت کنید..."
            aria-invalid={Boolean(errors.question)}
            className={cn(
              "w-full rounded-xl border bg-background/60 p-3.5 text-sm leading-7 text-foreground outline-none transition-colors focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
              errors.question ? "border-destructive" : "border-input"
            )}
            {...register("question")}
          />
          {errors.question ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.question.message}
            </p>
          ) : null}
        </div>

        {serverError ? (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
          >
            {serverError}
          </div>
        ) : null}

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-12 w-full cursor-pointer rounded-xl text-sm font-semibold shadow-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>در حال ارسال سوال...</span>
            </>
          ) : (
            <>
              <span>ارسال سوال به کلینیک</span>
              <SendHorizontal className="size-4 rotate-180" />
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
