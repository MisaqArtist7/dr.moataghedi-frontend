"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Smartphone } from "lucide-react";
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
        mode: "login",
        expiresInSeconds: otpData.expiresInSeconds,
        devOtp: otpData.devOtp,
      };
      sessionStorage.setItem(PENDING_OTP_KEY, JSON.stringify(meta));
      router.push(
        `/verify-otp?phone=${encodeURIComponent(otpData.phone)}&mode=login`
      );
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
        <span className="inline-flex items-center rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-primary">
          ورود به حساب کاربری
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground">
          خوش آمدید
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
          شماره موبایل خود را وارد کنید تا کد تایید یک‌بارمصرف برایتان ارسال
          شود.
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
          <div className="relative">
            <Smartphone
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground"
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
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
        <span>هنوز ثبت‌نام نکرده‌اید؟ </span>
        <Link
          href="/register"
          className="font-bold text-brand transition-colors hover:text-primary hover:underline"
        >
          ایجاد حساب کاربری
        </Link>
      </div>
    </div>
  );
}
