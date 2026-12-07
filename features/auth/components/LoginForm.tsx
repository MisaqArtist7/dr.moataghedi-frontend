"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Loader2,
  LogIn,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { loginSchema } from "../schemas/auth.schemas";
import { requestOtp } from "../services/auth.service";
import type {
  LoginFormValues,
  LoginPayload,
  PendingOtpMeta,
} from "../types/auth.types";

const PENDING_OTP_KEY = "dr_moataghedi_pending_otp";

export function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues, unknown, LoginPayload>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: "",
    },
  });

  async function onSubmit(data: LoginPayload) {
    setServerError(null);
    try {
      const otpData = await requestOtp(data.phone);
      const meta: PendingOtpMeta = {
        phone: otpData.phone,
        expiresInSeconds: otpData.expiresInSeconds,
        devOtp: otpData.devOtp,
      };
      sessionStorage.setItem(PENDING_OTP_KEY, JSON.stringify(meta));
      router.push(`/verify-otp?phone=${encodeURIComponent(otpData.phone)}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError("ارسال کد تایید با خطا مواجه شد. لطفاً مجدداً تلاش کنید.");
      }
    }
  }

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between gap-3">
          <span className="flex size-13 items-center justify-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/25">
            <LogIn className="size-6" aria-hidden="true" />
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span>ورود یا ثبت‌نام</span>
          </span>
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground">
          خوش آمدید
        </h1>
        <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
          شماره موبایل خود را وارد کنید؛ در صورتی که حساب کاربری نداشته باشید،
          پس از تایید کد به‌صورت خودکار ثبت‌نام و وارد می‌شوید.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="login-phone"
            className="block text-sm font-semibold text-foreground"
          >
            شماره موبایل
          </label>
          <div className="group relative">
            <Smartphone
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-brand"
            />
            <input
              id="login-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              dir="ltr"
              placeholder="09123456789"
              aria-invalid={Boolean(errors.phone)}
              className={cn(
                "h-12 w-full rounded-xl border bg-background/60 pl-4 pr-11 text-left text-sm font-medium tracking-wider text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
                errors.phone ? "border-destructive" : "border-input"
              )}
              {...register("phone")}
            />
          </div>
          {errors.phone ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.phone.message}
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
              <span>در حال ارسال کد تایید...</span>
            </>
          ) : (
            <>
              <span>دریافت کد تایید</span>
              <ArrowLeft className="size-4" />
            </>
          )}
        </Button>

        <div className="flex items-center justify-center gap-1.5 rounded-xl bg-secondary/50 px-3 py-2 text-[11px] font-medium text-muted-foreground">
          <ShieldCheck
            className="size-3.5 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <span>ورود سریع و ایمن با کد پیامکی یک‌بارمصرف</span>
        </div>
      </form>
    </div>
  );
}
