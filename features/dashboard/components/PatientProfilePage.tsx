"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarDays,
  CreditCard,
  Headset,
  Lock,
  Mail,
  MessageSquarePlus,
  Phone,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { RoleGuard, useAuth } from "@/features/auth";
import { CLINIC_PHONES, SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";

function formatPersianDateTime(iso?: string | null): string {
  if (!iso) return "ثبت نشده";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return "ثبت نشده";
  }
}

interface ProfileFieldCardProps {
  label: string;
  value: string;
  icon: typeof UserRound;
  dir?: "rtl" | "ltr";
  verifiedBadge?: string;
}

function ProfileFieldCard({
  label,
  value,
  icon: Icon,
  dir = "rtl",
  verifiedBadge,
}: ProfileFieldCardProps) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-background/70 p-4 transition-colors">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p
            dir={dir}
            className={cn(
              "mt-1 truncate text-sm font-bold text-foreground sm:text-base",
              dir === "ltr" && "text-right font-mono"
            )}
          >
            {value}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {verifiedBadge ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <BadgeCheck className="size-3.5" />
            <span>{verifiedBadge}</span>
          </span>
        ) : null}
        <span
          title="امکان ویرایش مستقیم وجود ندارد"
          className="inline-flex size-7 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground"
        >
          <Lock className="size-3.5" />
        </span>
      </div>
    </div>
  );
}

function PatientProfileContent() {
  const { user } = useAuth();
  const [showSupportNotice, setShowSupportNotice] = useState(false);

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <UserRound className="size-7" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold text-foreground sm:text-xl">
                  {user.fullName || "کاربر کلینیک"}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand">
                  <Lock className="size-3" />
                  <span>پروفایل محافظت‌شده</span>
                </span>
              </div>
              <p className="mt-1 text-xs leading-6 text-muted-foreground sm:text-sm">
                مشخصات ثبت‌شده شما در پرونده الکترونیک {SITE_INFO.doctorName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSupportNotice((prev) => !prev)}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 shrink-0 cursor-pointer gap-2 rounded-xl border-brand/35 bg-brand-soft/60 px-4 text-xs font-bold text-brand hover:bg-brand-soft hover:text-brand"
            )}
          >
            <Headset className="size-4" />
            <span>درخواست تغییر اطلاعات</span>
          </button>
        </div>

        {/* Interactive Warning Notice when user clicks "درخواست تغییر اطلاعات" */}
        {showSupportNotice ? (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 sm:p-5"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300">
                <ShieldAlert className="size-5" />
              </span>
              <div className="min-w-0 flex-1 space-y-2">
                <h2 className="text-sm font-extrabold text-amber-800 dark:text-amber-200">
                  امکان تغییر مستقیم اطلاعات حساب کاربری وجود ندارد
                </h2>
                <p className="text-xs leading-6 text-amber-900/90 dark:text-amber-100/90 sm:text-sm">
                  برای حفظ صحت سوابق پرونده پزشکی، نوبت‌های مشاوره و جلوگیری از
                  تداخل اطلاعات در سیستم مطب، ویرایش نام و نام خانوادگی، شماره
                  موبایل یا سایر مشخصات هویتی تنها پس از تایید و توسط پشتیبانی
                  مطب انجام می‌شود.
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <Link
                    href="/support"
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "h-9 gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                    )}
                  >
                    <MessageSquarePlus className="size-3.5" />
                    <span>ارسال تیکت به پشتیبانی</span>
                  </Link>
                  <a
                    href={CLINIC_PHONES[0]?.href ?? "tel:+982188661818"}
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "h-9 gap-1.5 rounded-xl bg-card px-3.5 text-xs font-bold"
                    )}
                  >
                    <Phone className="size-3.5 text-brand" />
                    <span>تماس با مطب ({SITE_INFO.phone})</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Read-Only User Data Grid */}
      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-foreground">
              اطلاعات هویتی و تماس
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              این اطلاعات به‌صورت خودکار در فرم‌های رزرو مشاوره و تیکت‌های شما
              استفاده می‌شود.
            </p>
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <ProfileFieldCard
            label="نام و نام خانوادگی"
            value={user.fullName || "ثبت نشده"}
            icon={UserRound}
          />
          <ProfileFieldCard
            label="شماره موبایل"
            value={user.phone}
            icon={Phone}
            dir="ltr"
            verifiedBadge={user.isPhoneVerified ? "تایید شده" : undefined}
          />
          <ProfileFieldCard
            label="کد ملی"
            value={user.nationalCode || "ثبت نشده"}
            icon={CreditCard}
            dir={user.nationalCode ? "ltr" : "rtl"}
          />
          <ProfileFieldCard
            label="ایمیل"
            value={user.email || "ثبت نشده"}
            icon={Mail}
            dir={user.email ? "ltr" : "rtl"}
          />
          <ProfileFieldCard
            label="تاریخ عضویت"
            value={formatPersianDateTime(user.createdAt)}
            icon={CalendarDays}
          />
          <ProfileFieldCard
            label="آخرین ورود به سیستم"
            value={formatPersianDateTime(user.lastLoginAt)}
            icon={CalendarDays}
          />
        </div>
      </section>

      {/* Permanent Support Guidance Card */}
      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Headset className="size-5" />
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-foreground sm:text-base">
                  نیاز به اصلاح مشخصات یا تغییر شماره موبایل دارید؟
                </h3>
                <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
                  برای تغییر نام، کد ملی، ایمیل یا شماره تماس و جلوگیری از
                  تداخل در نوبت‌ها و پرونده کلینیک، می‌توانید تیکت ثبت کنید یا
                  با پذیرش مطب تماس بگیرید.
                </p>
              </div>
            </div>

            <Link
              href="/support"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 shrink-0 gap-2 rounded-xl px-4 text-xs font-bold shadow-sm"
              )}
            >
              <MessageSquarePlus className="size-4" />
              <span>ثبت تیکت تغییر اطلاعات</span>
            </Link>
          </div>

          <div className="grid gap-3 border-t border-border/80 pt-5 sm:grid-cols-3">
            {CLINIC_PHONES.map((phoneItem) => (
              <a
                key={phoneItem.href}
                href={phoneItem.href}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-background/70 px-4 py-3 transition-all hover:border-brand/50 hover:bg-brand-soft/40"
              >
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium text-muted-foreground">
                    {phoneItem.label}
                  </p>
                  <p
                    dir="ltr"
                    className="mt-0.5 text-right font-mono text-sm font-bold text-foreground transition-colors group-hover:text-brand"
                  >
                    {phoneItem.display}
                  </p>
                </div>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand transition-transform group-hover:scale-105">
                  <Phone className="size-4" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function PatientProfilePage() {
  return (
    <RoleGuard allowedRoles={["USER", "SECRETARY", "SUPER_ADMIN"]}>
      <PatientProfileContent />
    </RoleGuard>
  );
}
