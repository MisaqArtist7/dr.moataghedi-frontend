"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Copy,
  LayoutDashboard,
  Loader2,
  MapPin,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import {
  getPanelLabelForRole,
  getPanelRouteForRole,
  isStaffRole,
  ROLE_LABELS,
  useAuth,
} from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import { IRAN_CITY_OPTIONS } from "@/lib/iran-locations";
import { SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import {
  NOSE_TYPE_LABELS,
  type NoseType,
} from "@/types/api.types";
import { consultationFormSchema } from "../schemas/consultation.schemas";
import {
  createConsultation,
  trackConsultation,
} from "../services/consultation.service";
import type {
  ConsultationFormInput,
  ConsultationFormOutput,
  ConsultationRecord,
} from "../types/consultation.types";

const NOSE_SELECT_OPTIONS: Array<{ value: NoseType | ""; label: string }> = [
  { value: "", label: "مطمئن نیستم / انتخاب نشده" },
  { value: "FLESHY", label: NOSE_TYPE_LABELS.FLESHY },
  { value: "BONY", label: NOSE_TYPE_LABELS.BONY },
  { value: "COMBINATION", label: NOSE_TYPE_LABELS.COMBINATION },
];

export function ConsultationForm() {
  const { user } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [created, setCreated] = useState<ConsultationRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ConsultationFormInput, unknown, ConsultationFormOutput>({
    resolver: zodResolver(consultationFormSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      age: "",
      city: "",
      type: "IN_PERSON",
      noseType: "",
      hasPreviousSurgery: false,
      hasBreathingIssue: false,
      patientNote: "",
    },
  });

  const activeType = useWatch({ control, name: "type" });
  const isOnline = activeType === "ONLINE";

  // Auto-fill signed-in user info
  useEffect(() => {
    if (!user) return;
    if (user.fullName) setValue("fullName", user.fullName);
    if (user.phone) setValue("phone", user.phone);
  }, [user, setValue]);

  // Reset confirmation view when leaving /consultation (works with Next.js 16 Activity/Cache Components)
  // and if the booking is deleted while viewing this tab
  useEffect(() => {
    if (!created) return;

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState !== "visible") return;
      void trackConsultation(created.trackingCode).catch(() => {
        setCreated(null);
      });
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      setCreated(null);
    };
  }, [created]);

  async function onSubmit(data: ConsultationFormOutput) {
    setServerError(null);
    try {
      const record = await createConsultation({
        fullName: data.fullName,
        phone: data.phone,
        age: data.age,
        city: data.city || undefined,
        type: data.type,
        noseType: data.noseType ? (data.noseType as NoseType) : undefined,
        hasPreviousSurgery: data.hasPreviousSurgery,
        hasBreathingIssue: data.hasBreathingIssue,
        patientNote: data.patientNote || undefined,
      });
      setCreated(record);
      reset();
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : "ثبت درخواست مشاوره با خطا مواجه شد. لطفاً مجدداً تلاش کنید."
      );
    }
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  // Staff (SUPER_ADMIN / SECRETARY) manage consultations in their panel rather than booking as patients
  if (user && isStaffRole(user.role)) {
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
            <h2 className="mt-2 text-lg font-extrabold text-foreground sm:text-xl">
              فرم رزرو مشاوره مخصوص مراجعین است
            </h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              شما با نقش{" "}
              <strong className="font-bold text-foreground">
                {ROLE_LABELS[user.role]}
              </strong>{" "}
              وارد سیستم شده‌اید. برای مشاهده، تایید و مدیریت نوبت‌های مشاوره
              مراجعین به پنل اختصاصی خود بروید.
            </p>
            <Link
              href={panelHref}
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "mt-5 h-11 rounded-xl px-5 text-sm font-semibold"
              )}
            >
              <LayoutDashboard className="size-4" />
              <span>ورود به {panelLabel}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (created) {
    return (
      <div className="rounded-3xl border border-brand/35 bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
        <div className="flex items-start gap-3.5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <CheckCircle2 className="size-6" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold text-foreground">
              درخواست مشاوره شما با موفقیت ثبت شد
            </h2>
            <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
              منشی مطب دکتر بابک معتقدی در ساعات پاسخگویی برای هماهنگی دقیق
              زمان مشاوره با شما تماس می‌گیرد.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand/25 bg-brand-soft/70 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              کد پیگیری نوبت شما
            </p>
            <p
              dir="ltr"
              className="mt-1 text-left font-mono text-xl font-extrabold tracking-wider text-primary"
            >
              {created.trackingCode}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyCode(created.trackingCode)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-card px-4 py-2 text-xs font-bold text-primary shadow-xs transition-colors hover:bg-brand hover:text-brand-foreground"
          >
            <Copy className="size-3.5" />
            <span>{copied ? "کپی شد" : "کپی کد پیگیری"}</span>
          </button>
        </div>

        <div className="mt-4 rounded-2xl border border-border bg-background/70 px-4 py-3 text-xs leading-6 text-foreground/85">
          {created.type === "ONLINE" ? (
            <span>
              <strong className="font-bold text-primary">
                هزینه ویزیت آنلاین: ۳۰۰,۰۰۰ تومان
              </strong>{" "}
              — پرداخت به‌صورت آنلاین پس از تایید نوبت در پنل کاربری انجام
              می‌شود.
            </span>
          ) : (
            <span>
              <strong className="font-bold text-primary">
                هزینه ویزیت حضوری: ۳۰۰,۰۰۰ تومان
              </strong>{" "}
              — هنگام مراجعه به‌صورت حضوری در مطب دریافت می‌شود.
            </span>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href={
              user && (user.role === "SUPER_ADMIN" || user.role === "SECRETARY")
                ? "/admin/consultations"
                : "/dashboard/consultations"
            }
            onClick={() => setCreated(null)}
            className="btn-shiny inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground shadow-sm sm:text-sm"
          >
            <LayoutDashboard className="size-4" />
            <span>مشاهده نوبت‌های من در پنل</span>
          </Link>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setCreated(null)}
            className="h-11 cursor-pointer rounded-xl px-5 text-xs sm:text-sm"
          >
            ثبت درخواست ویزیت جدید
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Stethoscope className="size-5" />
        </span>
        <div>
          <h2 className="text-lg font-extrabold text-foreground sm:text-xl">
            فرم رزرو نوبت ویزیت
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            ابتدا نوع ویزیت (حضوری یا آنلاین) را انتخاب کرده و فرم را تکمیل کنید
          </p>
        </div>
      </div>

      {/* 2-Part Visit Mode Switcher */}
      <div
        role="tablist"
        aria-label="انتخاب نوع ویزیت"
        className="mb-6 grid gap-3 sm:grid-cols-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isOnline}
          onClick={() => setValue("type", "IN_PERSON")}
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-right transition-all duration-150",
            !isOnline
              ? "border-brand bg-brand-soft/80 shadow-xs ring-2 ring-brand/15"
              : "border-border bg-background/60 hover:border-brand/40 hover:bg-card"
          )}
        >
          <span
            className={cn(
              "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
              !isOnline
                ? "bg-brand text-brand-foreground"
                : "bg-muted text-muted-foreground"
            )}
          >
            <MapPin className="size-5" />
          </span>
          <div className="min-w-0">
            <p
              className={cn(
                "text-sm font-extrabold",
                !isOnline ? "text-primary" : "text-foreground"
              )}
            >
              ویزیت حضوری
            </p>
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
              معاینه مستقیم در مطب تهران (سریع و بدون نیاز به عکس)
            </p>
          </div>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={isOnline}
          onClick={() => setValue("type", "ONLINE")}
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-right transition-all duration-150",
            isOnline
              ? "border-brand bg-brand-soft/80 shadow-xs ring-2 ring-brand/15"
              : "border-border bg-background/60 hover:border-brand/40 hover:bg-card"
          )}
        >
          <span
            className={cn(
              "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
              isOnline
                ? "bg-brand text-brand-foreground"
                : "bg-muted text-muted-foreground"
            )}
          >
            <Video className="size-5" />
          </span>
          <div className="min-w-0">
            <p
              className={cn(
                "text-sm font-extrabold",
                isOnline ? "text-primary" : "text-foreground"
              )}
            >
              ویزیت آنلاین
            </p>
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
              بررسی غیرحضوری مشخصات بینی و راهنمایی اولیه
            </p>
          </div>
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="consult-fullName"
              className="block text-sm font-semibold text-foreground"
            >
              نام و نام خانوادگی *
            </label>
            <input
              id="consult-fullName"
              type="text"
              placeholder="مثلاً: مریم احمدی"
              aria-invalid={Boolean(errors.fullName)}
              className={cn(
                "h-11 w-full rounded-xl border bg-background/60 px-3.5 text-sm text-foreground outline-none transition-colors focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
                errors.fullName ? "border-destructive" : "border-input"
              )}
              {...register("fullName")}
            />
            {errors.fullName ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.fullName.message}
              </p>
            ) : null}
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <label
              htmlFor="consult-phone"
              className="block text-sm font-semibold text-foreground"
            >
              شماره موبایل *
            </label>
            <input
              id="consult-phone"
              type="tel"
              inputMode="numeric"
              dir="ltr"
              placeholder="09123456789"
              aria-invalid={Boolean(errors.phone)}
              className={cn(
                "h-11 w-full rounded-xl border bg-background/60 px-3.5 text-left text-sm font-medium tracking-wider text-foreground outline-none transition-colors focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
                errors.phone ? "border-destructive" : "border-input"
              )}
              {...register("phone")}
            />
            {errors.phone ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.phone.message}
              </p>
            ) : null}
          </div>
        </div>

        {!isOnline ? (
          <>
            {/* In-Person Visit: City + Clinic Schedule Notice */}
            <div className="space-y-1.5">
              <label
                htmlFor="consult-city"
                className="block text-sm font-semibold text-foreground"
              >
                شهر محل سکونت *
              </label>
              <Controller
                name="city"
                control={control}
                render={({ field }) => (
                  <CustomSelect
                    id="consult-city"
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    options={IRAN_CITY_OPTIONS}
                    placeholder="انتخاب یا جستجوی شهر..."
                    searchable
                    searchPlaceholder="جستجوی شهر یا استان (مثلاً: دماوند)..."
                    emptyText="شهری با این نام یافت نشد."
                    maxVisibleOptions={2000}
                    ariaLabel="شهر محل سکونت"
                    size="lg"
                    className="w-full"
                    triggerClassName={cn(
                      "bg-background/60",
                      errors.city && "border-destructive"
                    )}
                  />
                )}
              />
              {errors.city ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.city.message}
                </p>
              ) : null}
            </div>

            <div className="rounded-2xl border border-brand/25 bg-brand-soft/50 p-4 text-xs leading-6 text-foreground/85">
              <div className="flex items-center gap-2 font-bold text-primary">
                <Clock className="size-4 text-brand" />
                <span>ساعات پذیرش مطب: {SITE_INFO.hours}</span>
              </div>
              <p className="mt-1 text-muted-foreground">{SITE_INFO.address}</p>
              <p className="mt-2 border-t border-brand/20 pt-2 font-bold text-primary">
                هزینه ویزیت حضوری: ۳۰۰,۰۰۰ تومان (پرداخت در مطب هنگام مراجعه)
              </p>
            </div>
          </>
        ) : (
          <>
            {/* Online Visit: Age, Nose Type, City & Clinical History */}
            <div className="grid gap-4 sm:grid-cols-3">
              {/* Age */}
              <div className="space-y-1.5">
                <label
                  htmlFor="consult-age"
                  className="block text-sm font-semibold text-foreground"
                >
                  سن (اختیاری)
                </label>
                <input
                  id="consult-age"
                  type="text"
                  inputMode="numeric"
                  placeholder="مثلاً: ۲۶"
                  aria-invalid={Boolean(errors.age)}
                  className={cn(
                    "h-11 w-full rounded-xl border bg-background/60 px-3.5 text-sm text-foreground outline-none transition-colors focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
                    errors.age ? "border-destructive" : "border-input"
                  )}
                  {...register("age")}
                />
                {errors.age ? (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {errors.age.message}
                  </p>
                ) : null}
              </div>

              {/* Nose Type */}
              <div className="space-y-1.5">
                <label
                  htmlFor="consult-noseType"
                  className="block text-sm font-semibold text-foreground"
                >
                  نوع بینی (اختیاری)
                </label>
                <Controller
                  name="noseType"
                  control={control}
                  render={({ field }) => (
                    <CustomSelect
                      id="consult-noseType"
                      value={(field.value ?? "") as NoseType | ""}
                      onChange={field.onChange}
                      options={NOSE_SELECT_OPTIONS}
                      placeholder="مطمئن نیستم / انتخاب نشده"
                      ariaLabel="نوع بینی"
                      size="lg"
                      className="w-full"
                    />
                  )}
                />
              </div>

              {/* City */}
              <div className="space-y-1.5">
                <label
                  htmlFor="consult-city-online"
                  className="block text-sm font-semibold text-foreground"
                >
                  شهر محل سکونت *
                </label>
                <Controller
                  name="city"
                  control={control}
                  render={({ field }) => (
                    <CustomSelect
                      id="consult-city-online"
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      options={IRAN_CITY_OPTIONS}
                      placeholder="انتخاب یا جستجوی شهر..."
                      searchable
                      searchPlaceholder="جستجوی شهر یا استان (مثلاً: دماوند)..."
                      emptyText="شهری با این نام یافت نشد."
                      maxVisibleOptions={2000}
                      ariaLabel="شهر محل سکونت"
                      size="lg"
                      className="w-full"
                      triggerClassName={cn(
                        "bg-background/60",
                        errors.city && "border-destructive"
                      )}
                    />
                  )}
                />
                {errors.city ? (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {errors.city.message}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Clinical Checkboxes */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background/60 px-4 py-3 text-sm text-foreground transition-colors hover:border-brand/40">
                <input
                  type="checkbox"
                  className="size-4 accent-brand"
                  {...register("hasPreviousSurgery")}
                />
                <span>سابقه جراحی قبلی بینی (ترمیمی)</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background/60 px-4 py-3 text-sm text-foreground transition-colors hover:border-brand/40">
                <input
                  type="checkbox"
                  className="size-4 accent-brand"
                  {...register("hasBreathingIssue")}
                />
                <span>مشکل تنفسی یا انحراف تیغه دارم</span>
              </label>
            </div>

            <div className="rounded-2xl border border-brand/25 bg-brand-soft/50 p-4 text-xs leading-6 text-primary">
              <p className="font-bold">
                هزینه ویزیت آنلاین: ۳۰۰,۰۰۰ تومان (پرداخت به‌صورت آنلاین پس از
                تایید و هماهنگی نوبت)
              </p>
            </div>
          </>
        )}

        {/* Patient Note */}
        <div className="space-y-1.5">
          <label
            htmlFor="consult-note"
            className="block text-sm font-semibold text-foreground"
          >
            توضیحات و انتظارات شما (اختیاری)
          </label>
          <textarea
            id="consult-note"
            rows={3}
            placeholder="اگر نکته خاصی درباره فرم دلخواه یا زمان مراجعه دارید بنویسید..."
            className="w-full rounded-xl border border-input bg-background/60 p-3.5 text-sm leading-7 text-foreground outline-none transition-colors focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15"
            {...register("patientNote")}
          />
          {errors.patientNote ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.patientNote.message}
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
              <span>در حال ثبت نوبت...</span>
            </>
          ) : (
            <>
              <CalendarCheck2 className="size-4" />
              <span>
                {isOnline
                  ? "ثبت درخواست ویزیت آنلاین"
                  : "ثبت نوبت ویزیت حضوری"}
              </span>
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
