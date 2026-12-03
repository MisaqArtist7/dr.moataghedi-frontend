"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Edit3,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  normalizeDigits,
  otpSchema,
  type OtpFormValues,
} from "../schemas/auth.schemas";
import { resendOtpCode, verifyOtpCode } from "../services/auth.service";
import type { AuthFlow } from "../types/auth.types";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 120;

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function VerifyOtpForm() {
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone") ?? "09120000000";
  const flow: AuthFlow =
    searchParams.get("flow") === "register" ? "register" : "login";

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [isResending, setIsResending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const {
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: "" },
  });

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  function updateDigits(next: string[]) {
    setDigits(next);
    setValue("code", next.join(""), { shouldValidate: false });
  }

  function handleDigitChange(index: number, rawValue: string) {
    const cleaned = normalizeDigits(rawValue).replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      updateDigits(next);
      return;
    }

    // Handle multi-digit input (e.g. mobile SMS autofill)
    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < OTP_LENGTH; i++) {
        next[i] = cleaned[i] ?? "";
      }
      updateDigits(next);
      const focusIdx = Math.min(cleaned.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    updateDigits(next);

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = normalizeDigits(event.clipboardData.getData("text")).replace(
      /\D/g,
      ""
    );
    if (!pasted) return;
    const next = Array(OTP_LENGTH)
      .fill("")
      .map((_, i) => pasted[i] ?? "");
    updateDigits(next);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  }

  async function handleResend() {
    if (secondsLeft > 0 || isResending) return;
    setIsResending(true);
    setStatusMessage(null);
    const res = await resendOtpCode(phone);
    setIsResending(false);
    setSecondsLeft(RESEND_SECONDS);
    setStatusMessage({
      type: res.ok ? "success" : "error",
      text: res.message,
    });
  }

  async function onSubmit(values: OtpFormValues) {
    setStatusMessage(null);
    const res = await verifyOtpCode({
      phone,
      code: normalizeDigits(values.code),
      flow,
    });
    setStatusMessage({
      type: res.ok ? "success" : "error",
      text: res.message,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {/* Target Phone Pill */}
      <div className="flex items-center justify-between rounded-2xl border border-border bg-background/70 px-4 py-3">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground">
            کد ۶ رقمی ارسال شده به:
          </span>
          <span dir="ltr" className="mt-0.5 text-right text-sm font-bold text-foreground">
            {phone}
          </span>
        </div>

        <Link
          href={flow === "register" ? "/register" : "/login"}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
        >
          <Edit3 className="size-3.5" />
          <span>ویرایش شماره</span>
        </Link>
      </div>

      {/* 6-Digit OTP Boxes (LTR so digits progress left-to-right naturally) */}
      <div className="space-y-2.5">
        <div
          dir="ltr"
          className="grid grid-cols-6 gap-2 sm:gap-2.5"
          aria-label="کد تایید ۶ رقمی"
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={OTP_LENGTH}
              value={digit}
              onChange={(e) => handleDigitChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              aria-label={`رقم ${index + 1} از ${OTP_LENGTH}`}
              aria-invalid={Boolean(errors.code)}
              className={cn(
                "h-13 w-full rounded-xl border bg-background/60 text-center text-lg font-extrabold text-foreground outline-none transition-all focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
                errors.code ? "border-destructive" : "border-input",
                digit && "border-brand/60 bg-card"
              )}
            />
          ))}
        </div>

        {errors.code ? (
          <p role="alert" className="text-center text-xs font-medium text-destructive">
            {errors.code.message}
          </p>
        ) : null}
      </div>

      {/* Feedback Banner */}
      {statusMessage ? (
        <div
          role="status"
          className={cn(
            "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-6 font-medium",
            statusMessage.type === "success"
              ? "border-brand/30 bg-brand-soft text-primary"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          )}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
          ) : null}
          <span>{statusMessage.text}</span>
        </div>
      ) : null}

      {/* Verify Button */}
      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="h-12 w-full cursor-pointer rounded-xl text-sm font-semibold shadow-sm"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            <span>در حال بررسی کد...</span>
          </>
        ) : (
          <>
            <ShieldCheck className="size-4" />
            <span>تایید و ورود</span>
          </>
        )}
      </Button>

      {/* Resend Timer */}
      <div className="flex items-center justify-center border-t border-border pt-5 text-xs text-muted-foreground">
        {secondsLeft > 0 ? (
          <span>
            امکان ارسال مجدد کد تا{" "}
            <strong dir="ltr" className="font-bold text-foreground">
              {formatTimer(secondsLeft)}
            </strong>{" "}
            دیگر
          </span>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending}
            className="inline-flex cursor-pointer items-center gap-1.5 font-bold text-brand transition-colors hover:text-primary disabled:opacity-50"
          >
            <RefreshCw
              className={cn("size-3.5", isResending && "animate-spin")}
            />
            <span>ارسال مجدد کد تایید</span>
          </button>
        )}
      </div>
    </form>
  );
}
