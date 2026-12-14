"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { useAuth } from "../context/AuthContext";
import { adminLoginSchema } from "../schemas/auth.schemas";
import { adminLogin } from "../services/auth.service";
import type {
  AdminLoginFormValues,
  AdminLoginPayload,
} from "../types/auth.types";
import { AuthShell } from "./AuthShell";

const ADMIN_REMEMBER_KEY = "dr_moataghedi_admin_remember";

export function AdminLoginForm() {
  const { setUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginFormValues, unknown, AdminLoginPayload>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ADMIN_REMEMBER_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as {
        username?: string;
        password?: string;
      };
      if (parsed.username) setValue("username", parsed.username);
      if (parsed.password) setValue("password", parsed.password);
      setRememberMe(true);
    } catch {
      // Ignore invalid stored data
    }
  }, [setValue]);

  async function onSubmit(data: AdminLoginPayload) {
    setServerError(null);
    try {
      const result = await adminLogin(data);
      try {
        if (rememberMe) {
          localStorage.setItem(
            ADMIN_REMEMBER_KEY,
            JSON.stringify({ username: data.username, password: data.password })
          );
        } else {
          localStorage.removeItem(ADMIN_REMEMBER_KEY);
        }
      } catch {
        // Ignore storage errors
      }
      setUser(result.user);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError("ورود با خطا مواجه شد. لطفاً مجدداً تلاش کنید.");
      }
    }
  }

  return (
    <AuthShell>
      <div>
        <div className="mb-6">
          <div className="flex items-center justify-between gap-3">
            <span className="flex size-13 items-center justify-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/25">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
              <LockKeyhole className="size-3.5" aria-hidden="true" />
              <span>پنل مدیریت</span>
            </span>
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground">
            ورود ادمین
          </h1>
          <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
            نام کاربری و رمز عبور مدیریت را وارد کنید تا مستقیماً وارد پنل ادمین
            شوید.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="admin-username"
              className="block text-sm font-semibold text-foreground"
            >
              نام کاربری
            </label>
            <div className="group relative">
              <UserRound
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-brand"
              />
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                dir="ltr"
                placeholder="admin"
                aria-invalid={Boolean(errors.username)}
                className={cn(
                  "h-12 w-full rounded-xl border bg-background/60 pl-4 pr-11 text-left text-sm font-medium text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
                  errors.username ? "border-destructive" : "border-input"
                )}
                {...register("username")}
              />
            </div>
            {errors.username ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.username.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold text-foreground"
            >
              رمز عبور
            </label>
            <div className="group relative">
              <LockKeyhole
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-brand"
              />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                dir="ltr"
                placeholder="••••••••"
                aria-invalid={Boolean(errors.password)}
                className={cn(
                  "h-12 w-full rounded-xl border bg-background/60 pl-11 pr-11 text-left text-sm font-medium text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
                  errors.password ? "border-destructive" : "border-input"
                )}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-muted-foreground transition-colors hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4.5" />
                ) : (
                  <Eye className="size-4.5" />
                )}
              </button>
            </div>
            {errors.password ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 select-none text-xs font-semibold text-foreground/85">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="size-4 cursor-pointer rounded border-input accent-brand"
            />
            <span>مرا به خاطر بسپار (ذخیره نام کاربری و رمز عبور)</span>
          </label>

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
                <span>در حال ورود به پنل ادمین...</span>
              </>
            ) : (
              <>
                <span>ورود به پنل ادمین</span>
                <ArrowLeft className="size-4" />
              </>
            )}
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}
