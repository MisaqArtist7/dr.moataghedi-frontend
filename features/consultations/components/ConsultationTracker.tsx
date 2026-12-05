"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  CONSULTATION_STATUS_LABELS,
  CONSULTATION_STATUS_STYLES,
  CONSULTATION_TYPE_LABELS,
} from "@/types/api.types";
import { trackConsultationSchema } from "../schemas/consultation.schemas";
import { trackConsultation } from "../services/consultation.service";
import type {
  ConsultationRecord,
  TrackConsultationInput,
} from "../types/consultation.types";

export function ConsultationTracker() {
  const [result, setResult] = useState<ConsultationRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TrackConsultationInput>({
    resolver: zodResolver(trackConsultationSchema),
    defaultValues: { trackingCode: "" },
  });

  async function onSubmit(data: TrackConsultationInput) {
    setErrorMessage(null);
    setResult(null);
    try {
      const record = await trackConsultation(data.trackingCode);
      setResult(record);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : "درخواستی با این کد پیگیری یافت نشد."
      );
    }
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5">
      <h2 className="text-base font-extrabold text-foreground">
        پیگیری وضعیت نوبت مشاوره
      </h2>
      <p className="mt-1 text-xs leading-6 text-muted-foreground">
        اگر قبلاً درخواست مشاوره ثبت کرده‌اید، کد پیگیری خود را وارد کنید.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-3">
        <div className="flex gap-2">
          <input
            type="text"
            dir="ltr"
            placeholder="DR-482913"
            aria-invalid={Boolean(errors.trackingCode)}
            className={cn(
              "h-11 flex-1 rounded-xl border bg-background/60 px-3.5 text-left font-mono text-sm text-foreground outline-none transition-colors focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
              errors.trackingCode ? "border-destructive" : "border-input"
            )}
            {...register("trackingCode")}
          />
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="h-11 shrink-0 cursor-pointer rounded-xl px-4 text-xs font-semibold"
          >
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                <Search className="size-4" />
                <span>پیگیری</span>
              </>
            )}
          </Button>
        </div>

        {errors.trackingCode ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errors.trackingCode.message}
          </p>
        ) : null}

        {errorMessage ? (
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {errorMessage}
          </p>
        ) : null}
      </form>

      {result ? (
        <div className="mt-5 space-y-2.5 rounded-2xl border border-brand/30 bg-brand-soft/70 p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">کد پیگیری:</span>
            <span dir="ltr" className="font-mono font-bold text-primary">
              {result.trackingCode}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">نام مراجع:</span>
            <span className="font-bold text-foreground">{result.fullName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">نوع مشاوره:</span>
            <span className="font-semibold text-foreground">
              {CONSULTATION_TYPE_LABELS[result.type]}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-brand/20 pt-2.5">
            <span className="text-muted-foreground">وضعیت فعلی:</span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-bold",
                CONSULTATION_STATUS_STYLES[result.status].badge
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-2 rounded-full",
                  CONSULTATION_STATUS_STYLES[result.status].dot
                )}
              />
              <span>{CONSULTATION_STATUS_LABELS[result.status]}</span>
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
