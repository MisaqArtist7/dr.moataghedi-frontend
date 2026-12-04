"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Smartphone, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { registerSchema } from "../schemas/auth.schemas";
import { requestOtp } from "../services/auth.service";
import type {
  PendingOtpMeta,
  RegisterFormValues,
  RegisterPayload,
} from "../types/auth.types";

const PENDING_OTP_KEY = "dr_moataghedi_pending_otp";

export function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues, unknown, RegisterPayload>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
    },
  });

  async function onSubmit(data: RegisterPayload) {
    setServerError(null);
    try {
      const otpData = await requestOtp(data.phone);
      const fullName = `${data.firstName.trim()} ${data.lastName.trim()}`;
      const meta: PendingOtpMeta = {
        phone: otpData.phone,
        mode: "register",
        fullName,
        expiresInSeconds: otpData.expiresInSeconds,
        devOtp: otpData.devOtp,
      };
      sessionStorage.setItem(PENDING_OTP_KEY, JSON.stringify(meta));
      router.push(
        `/verify-otp?phone=${encodeURIComponent(otpData.phone)}&mode=register`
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
          ثبت‌نام مراجع جدید
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground">
          ایجاد حساب کاربری
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
          مشخصات خود را وارد کنید تا با ارسال کد تایید، حساب شما فعال شود.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {/* First Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-first-name"
              className="block text-sm font-semibold text-foreground"
            >
              نام
            </label>
            <div className="relative">
              <User
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="register-first-name"
                type="text"
                autoComplete="given-name"
                placeholder="مثلاً: سارا"
                aria-invalid={Boolean(errors.firstName)}
                className={cn(
                  "h-11 w-full rounded-xl border bg-background/60 pl-3.5 pr-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
                  errors.firstName ? "border-destructive" : "border-input"
                )}
                {...register("firstName")}
              />
            </div>
            {errors.firstName ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.firstName.message}
              </p>
            ) : null}
          </div>

          {/* Last Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-last-name"
              className="block text-sm font-semibold text-foreground"
            >
              نام خانوادگی
            </label>
            <input
              id="register-last-name"
              type="text"
              autoComplete="family-name"
              placeholder="مثلاً: محمدی"
              aria-invalid={Boolean(errors.lastName)}
              className={cn(
                "h-11 w-full rounded-xl border bg-background/60 px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
                errors.lastName ? "border-destructive" : "border-input"
              )}
              {...register("lastName")}
            />
            {errors.lastName ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.lastName.message}
              </p>
            ) : null}
          </div>
        </div>

        {/* Mobile Phone */}
        <div className="space-y-1.5">
          <label
            htmlFor="register-phone"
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
              id="register-phone"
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
          className="mt-2 h-12 w-full cursor-pointer rounded-xl text-sm font-semibold shadow-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>در حال ارسال کد تایید...</span>
            </>
          ) : (
            <>
              <span>ثبت‌نام و دریافت کد تایید</span>
              <ArrowLeft className="size-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
        <span>قبلاً ثبت‌نام کرده‌اید؟ </span>
        <Link
          href="/login"
          className="font-bold text-brand transition-colors hover:text-primary hover:underline"
        >
          ورود به حساب
        </Link>
      </div>
    </div>
  );
}
