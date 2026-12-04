"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { useAuth } from "../context/AuthContext";
import { normalizeDigits, verifyOtpSchema } from "../schemas/auth.schemas";
import { requestOtp, verifyOtp } from "../services/auth.service";
import type {
  AuthFlowMode,
  PendingOtpMeta,
  VerifyOtpFormValues,
  VerifyOtpPayload,
} from "../types/auth.types";

const OTP_LENGTH = 6;
const DEFAULT_RESEND_SECONDS = 60;
const PENDING_OTP_KEY = "dr_moataghedi_pending_otp";

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function readPendingOtpMeta(phone: string): PendingOtpMeta | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(PENDING_OTP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingOtpMeta;
    if (!phone || parsed.phone === phone) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  const phone = searchParams.get("phone") || "";
  const mode: AuthFlowMode =
    searchParams.get("mode") === "register" ? "register" : "login";

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_RESEND_SECONDS);
  const [isResending, setIsResending] = useState(false);
  const [pendingFullName] = useState<string | undefined>(
    () => readPendingOtpMeta(phone)?.fullName
  );
  const [devOtp, setDevOtp] = useState<string | undefined>(
    () => readPendingOtpMeta(phone)?.devOtp
  );
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const {
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<VerifyOtpFormValues, unknown, VerifyOtpPayload>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      code: "",
    },
  });

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  function syncCode(nextDigits: string[]) {
    setDigits(nextDigits);
    setValue("code", nextDigits.join(""), { shouldValidate: true });
  }

  function handleDigitChange(index: number, rawValue: string) {
    const cleaned = normalizeDigits(rawValue).replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      syncCode(next);
      return;
    }

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, OTP_LENGTH).split("");
      const next = Array.from(
        { length: OTP_LENGTH },
        (_, i) => pasted[i] ?? ""
      );
      syncCode(next);
      const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    syncCode(next);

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
    }
    if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  async function handleResend() {
    if (!phone || secondsLeft > 0 || isResending) return;
    setIsResending(true);
    setStatusMessage(null);
    try {
      const otpData = await requestOtp(phone);
      setSecondsLeft(DEFAULT_RESEND_SECONDS);
      if (otpData.devOtp) setDevOtp(otpData.devOtp);
      setStatusMessage({
        type: "success",
        text: "کد تایید جدید ارسال شد.",
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "ارسال مجدد کد با خطا مواجه شد.",
      });
    } finally {
      setIsResending(false);
    }
  }

  async function onSubmit(data: VerifyOtpPayload) {
    if (!phone) {
      setStatusMessage({
        type: "error",
        text: "شماره موبایل مشخص نیست. لطفاً دوباره وارد شوید.",
      });
      return;
    }

    setStatusMessage(null);
    try {
      const result = await verifyOtp({
        phone,
        code: data.code,
        fullName: mode === "register" ? pendingFullName : undefined,
      });

      sessionStorage.removeItem(PENDING_OTP_KEY);
      setUser(result.user);
      setStatusMessage({
        type: "success",
        text: "ورود شما با موفقیت انجام شد. در حال انتقال...",
      });
      router.replace("/");
    } catch (err) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "کد واردشده نامعتبر یا منقضی است.",
      });
    }
  }

  const editHref = mode === "register" ? "/register" : "/login";

  return (
    <div>
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-primary">
          <ShieldCheck className="size-3.5 text-brand" />
          <span>تایید شماره موبایل</span>
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground">
          کد تایید را وارد کنید
        </h1>
        <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
          کد ۶ رقمی ارسال‌شده به شماره{" "}
          <span dir="ltr" className="inline-block font-bold text-foreground">
            {phone || "—"}
          </span>{" "}
          را وارد نمایید.
        </p>

        <Link
          href={editHref}
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand transition-colors hover:text-primary hover:underline"
        >
          <Edit3 className="size-3.5" />
          <span>ویرایش شماره موبایل</span>
        </Link>
      </div>

      {/* Dev-mode OTP helper (only visible when backend SMS_MODE=test returns devOtp) */}
      {devOtp ? (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-brand/30 bg-brand-soft px-4 py-2.5 text-xs">
          <span className="font-medium text-primary">کد آزمایشی (Dev OTP):</span>
          <button
            type="button"
            onClick={() => handleDigitChange(0, devOtp)}
            className="cursor-pointer rounded-lg bg-card px-2.5 py-1 font-mono font-bold tracking-widest text-brand shadow-xs transition-colors hover:bg-brand hover:text-brand-foreground"
          >
            {devOtp}
          </button>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {/* 6-Digit OTP Boxes */}
        <div className="space-y-2">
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
                aria-label={`رقم ${index + 1} کد تایید`}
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
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.code.message}
            </p>
          ) : null}
        </div>

        {/* Status Feedback */}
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
            <span>تایید و ادامه</span>
          )}
        </Button>
      </form>

      {/* Resend Timer */}
      <div className="mt-6 flex items-center justify-between border-t border-border pt-5 text-xs">
        <span className="text-muted-foreground">کد را دریافت نکردید؟</span>

        {secondsLeft > 0 ? (
          <span className="font-semibold text-muted-foreground">
            ارسال مجدد تا{" "}
            <span dir="ltr" className="inline-block font-bold text-primary">
              {formatTimer(secondsLeft)}
            </span>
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
            <span>ارسال مجدد کد</span>
          </button>
        )}
      </div>
    </div>
  );
}
