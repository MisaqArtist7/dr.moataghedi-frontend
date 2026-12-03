"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CreditCard,
  Loader2,
  Smartphone,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  normalizeDigits,
  registerSchema,
  type RegisterFormValues,
} from "../schemas/auth.schemas";
import { requestRegisterOtp } from "../services/auth.service";

export function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      nationalCode: "",
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    const normalizedPhone = normalizeDigits(values.phone);
    const normalizedNationalCode = values.nationalCode
      ? normalizeDigits(values.nationalCode)
      : undefined;

    const result = await requestRegisterOtp({
      fullName: values.fullName.trim(),
      phone: normalizedPhone,
      nationalCode: normalizedNationalCode || undefined,
    });

    if (!result.ok) {
      setServerError(result.message);
      return;
    }

    router.push(
      `/verify-otp?phone=${encodeURIComponent(normalizedPhone)}&flow=register`
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {/* Full Name */}
      <div className="space-y-1.5">
        <label
          htmlFor="register-fullName"
          className="block text-sm font-semibold text-foreground"
        >
          نام و نام خانوادگی
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="register-fullName"
            type="text"
            autoComplete="name"
            placeholder="مثلاً سارا محمدی"
            aria-invalid={Boolean(errors.fullName)}
            className={cn(
              "h-12 w-full rounded-xl border bg-background/60 pl-4 pr-10 text-sm font-medium text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
              errors.fullName ? "border-destructive" : "border-input"
            )}
            {...register("fullName")}
          />
        </div>
        {errors.fullName ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errors.fullName.message}
          </p>
        ) : null}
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
          <Smartphone className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="register-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder="09123456789"
            aria-invalid={Boolean(errors.phone)}
            className={cn(
              "h-12 w-full rounded-xl border bg-background/60 pl-4 pr-10 text-left text-sm font-medium text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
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

      {/* Optional National Code */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="register-nationalCode"
            className="block text-sm font-semibold text-foreground"
          >
            کد ملی
          </label>
          <span className="text-xs text-muted-foreground">اختیاری</span>
        </div>
        <div className="relative">
          <CreditCard className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="register-nationalCode"
            type="text"
            inputMode="numeric"
            dir="ltr"
            placeholder="0012345678"
            aria-invalid={Boolean(errors.nationalCode)}
            className={cn(
              "h-12 w-full rounded-xl border bg-background/60 pl-4 pr-10 text-left text-sm font-medium text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
              errors.nationalCode ? "border-destructive" : "border-input"
            )}
            {...register("nationalCode")}
          />
        </div>
        {errors.nationalCode ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errors.nationalCode.message}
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
        className="mt-1 h-12 w-full cursor-pointer rounded-xl text-sm font-semibold shadow-sm"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            <span>در حال ارسال کد تایید...</span>
          </>
        ) : (
          <>
            <span>ادامه و دریافت کد تایید</span>
            <ArrowLeft className="size-4" />
          </>
        )}
      </Button>

      <div className="border-t border-border pt-5 text-center text-sm text-muted-foreground">
        قبلاً ثبت‌نام کرده‌اید؟{" "}
        <Link
          href="/login"
          className="font-bold text-brand transition-colors hover:text-primary"
        >
          وارد شوید
        </Link>
      </div>
    </form>
  );
}
