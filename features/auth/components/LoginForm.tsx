"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  loginSchema,
  normalizeDigits,
  type LoginFormValues,
} from "../schemas/auth.schemas";
import { requestLoginOtp } from "../services/auth.service";

export function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    const normalizedPhone = normalizeDigits(values.phone);
    const result = await requestLoginOtp({ phone: normalizedPhone });

    if (!result.ok) {
      setServerError(result.message);
      return;
    }

    router.push(
      `/verify-otp?phone=${encodeURIComponent(normalizedPhone)}&flow=login`
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="space-y-2">
        <label
          htmlFor="login-phone"
          className="block text-sm font-semibold text-foreground"
        >
          شماره موبایل
        </label>
        <div className="relative">
          <Smartphone className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="login-phone"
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
        ) : (
          <p className="text-xs text-muted-foreground">
            کد تایید یک‌بارمصرف به این شماره پیامک خواهد شد.
          </p>
        )}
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

      <div className="border-t border-border pt-5 text-center text-sm text-muted-foreground">
        حساب کاربری ندارید؟{" "}
        <Link
          href="/register"
          className="font-bold text-brand transition-colors hover:text-primary"
        >
          ثبت‌نام کنید
        </Link>
      </div>
    </form>
  );
}
