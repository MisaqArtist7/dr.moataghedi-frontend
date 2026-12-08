"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarDays,
  Check,
  CreditCard,
  Headset,
  Loader2,
  Lock,
  Mail,
  MessageSquarePlus,
  Phone,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { RoleGuard, useAuth } from "@/features/auth";
import { apiClient, ApiError } from "@/lib/api-client";
import { CLINIC_PHONES, SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import type { AuthUser } from "@/types/api.types";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

function toPersianDigits(input?: string | null): string {
  if (!input) return "";
  return input.replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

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

type ProfileCardTone =
  | "indigo"
  | "emerald"
  | "amber"
  | "sky"
  | "violet"
  | "rose";

const PROFILE_CARD_TONES: Record<
  ProfileCardTone,
  { card: string; icon: string }
> = {
  indigo: {
    card: "border-indigo-200/80 bg-indigo-50/35 hover:border-indigo-300",
    icon: "bg-indigo-100 text-indigo-600",
  },
  emerald: {
    card: "border-emerald-200/80 bg-emerald-50/35 hover:border-emerald-300",
    icon: "bg-emerald-100 text-emerald-600",
  },
  amber: {
    card: "border-amber-200/80 bg-amber-50/35 hover:border-amber-300",
    icon: "bg-amber-100 text-amber-600",
  },
  sky: {
    card: "border-sky-200/80 bg-sky-50/35 hover:border-sky-300",
    icon: "bg-sky-100 text-sky-600",
  },
  violet: {
    card: "border-violet-200/80 bg-violet-50/35 hover:border-violet-300",
    icon: "bg-violet-100 text-violet-600",
  },
  rose: {
    card: "border-rose-200/80 bg-rose-50/35 hover:border-rose-300",
    icon: "bg-rose-100 text-rose-600",
  },
};

interface ProfileFieldCardProps {
  label: string;
  value: string;
  icon: typeof UserRound;
  tone: ProfileCardTone;
  dir?: "rtl" | "ltr";
  mono?: boolean;
  verifiedBadge?: string;
}

function ProfileFieldCard({
  label,
  value,
  icon: Icon,
  tone,
  dir = "rtl",
  mono = false,
  verifiedBadge,
}: ProfileFieldCardProps) {
  const styles = PROFILE_CARD_TONES[tone];

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 rounded-2xl border p-4 transition-colors",
        styles.card
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          className={cn(
            "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl",
            styles.icon
          )}
        >
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p
            dir={dir}
            className={cn(
              "mt-1 truncate text-sm font-bold text-foreground sm:text-base",
              dir === "ltr" && "text-right tabular-nums",
              mono && "font-mono"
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

interface EditableOneTimeFieldCardProps {
  field: "nationalCode" | "email";
  label: string;
  placeholder: string;
  icon: typeof UserRound;
  onSaved: (updatedUser: AuthUser, message: string) => void;
}

function EditableOneTimeFieldCard({
  field,
  label,
  placeholder,
  icon: Icon,
  onSaved,
}: EditableOneTimeFieldCardProps) {
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isNationalCode = field === "nationalCode";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError(`لطفاً ${label} را وارد کنید.`);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const payload = isNationalCode
        ? { nationalCode: trimmed }
        : { email: trimmed };
      const res = await apiClient.patch<AuthUser>("/users/me", payload);
      onSaved(
        res.data,
        `${label} شما با موفقیت ثبت و در پرونده قفل شد.`
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : `خطا در ثبت ${label}. لطفاً مقدار واردشده را بررسی کنید.`
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="flex flex-col justify-between gap-3 rounded-2xl border border-brand/35 bg-brand-soft/30 p-4 transition-colors"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={`profile-${field}`}
              className="text-xs font-bold text-foreground"
            >
              {label}
            </label>
            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-brand">
              قابل ثبت یک‌باره
            </span>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <input
              id={`profile-${field}`}
              type={isNationalCode ? "text" : "email"}
              inputMode={isNationalCode ? "numeric" : "email"}
              maxLength={isNationalCode ? 10 : 255}
              dir="ltr"
              value={value}
              disabled={submitting}
              onChange={(e) => setValue(e.target.value)}
              placeholder={placeholder}
              className="h-9 min-w-0 flex-1 rounded-xl border border-border bg-card px-3 text-right font-mono text-xs text-foreground outline-none focus:border-brand disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={submitting || !value.trim()}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-3 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Check className="size-3.5" />
              )}
              <span>ثبت و قفل</span>
            </button>
          </div>

          {error ? (
            <p className="mt-1.5 text-[11px] font-semibold text-destructive">
              {error}
            </p>
          ) : (
            <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">
              پس از ثبت، این فیلد قفل می‌شود و تغییر آن فقط از طریق پشتیبانی
              امکان‌پذیر است.
            </p>
          )}
        </div>
      </div>
    </form>
  );
}

function PatientProfileContent() {
  const { user, setUser } = useAuth();
  const [showSupportNotice, setShowSupportNotice] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  if (!user) return null;

  function handleFieldSaved(updatedUser: AuthUser, message: string) {
    setUser(updatedUser);
    setSaveMessage(message);
  }

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
              <UserRound className="size-7" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold text-foreground sm:text-xl">
                  {user.fullName || "کاربر کلینیک"}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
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
              buttonVariants({ variant: "default" }),
              "h-10 shrink-0 cursor-pointer gap-2 rounded-xl px-4 text-xs font-bold shadow-sm"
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
            <div className="flex flex-col gap-4">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300">
                    <ShieldAlert className="size-5" />
                  </span>
                  <div className="min-w-0 space-y-1.5">
                    <h2 className="text-sm font-extrabold text-amber-800 dark:text-amber-200">
                      امکان تغییر مستقیم اطلاعات حساب کاربری وجود ندارد
                    </h2>
                    <p className="text-xs leading-6 text-amber-900/90 dark:text-amber-100/90 sm:text-sm">
                      برای حفظ صحت سوابق پرونده پزشکی، نوبت‌های مشاوره و
                      جلوگیری از تداخل اطلاعات در سیستم مطب، ویرایش نام و نام
                      خانوادگی، شماره موبایل یا سایر مشخصات هویتی تنها پس از
                      تایید و توسط پشتیبانی مطب انجام می‌شود.
                    </p>
                  </div>
                </div>

                <Link
                  href="/support?preset=profile-change"
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "h-10 shrink-0 gap-2 rounded-xl px-4 text-xs font-bold shadow-sm"
                  )}
                >
                  <MessageSquarePlus className="size-4" />
                  <span>ثبت تیکت تغییر اطلاعات</span>
                </Link>
              </div>

              <div className="grid gap-3 border-t border-amber-500/25 pt-4 sm:grid-cols-3">
                {CLINIC_PHONES.map((phoneItem) => (
                  <a
                    key={phoneItem.href}
                    href={phoneItem.href}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 transition-all hover:border-brand/50 hover:bg-brand-soft/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-medium text-muted-foreground">
                        {phoneItem.label}
                      </p>
                      <p
                        dir="ltr"
                        className="mt-0.5 text-right text-sm font-bold tabular-nums text-foreground transition-colors group-hover:text-brand"
                      >
                        {toPersianDigits(phoneItem.display)}
                      </p>
                    </div>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand transition-transform group-hover:scale-105">
                      <Phone className="size-4" />
                    </span>
                  </a>
                ))}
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

        {saveMessage ? (
          <div
            role="status"
            className="mb-4 flex items-center gap-2 rounded-2xl border border-brand/30 bg-brand-soft px-4 py-3 text-xs font-semibold text-primary"
          >
            <BadgeCheck className="size-4 shrink-0 text-brand" />
            <span>{saveMessage}</span>
          </div>
        ) : null}

        <div className="grid gap-3.5 sm:grid-cols-2">
          <ProfileFieldCard
            label="نام و نام خانوادگی"
            value={user.fullName || "ثبت نشده"}
            icon={UserRound}
            tone="indigo"
          />
          <ProfileFieldCard
            label="شماره موبایل"
            value={toPersianDigits(user.phone)}
            icon={Phone}
            tone="emerald"
            dir="ltr"
            verifiedBadge={user.isPhoneVerified ? "تایید شده" : undefined}
          />
          {user.nationalCode ? (
            <ProfileFieldCard
              label="کد ملی"
              value={toPersianDigits(user.nationalCode)}
              icon={CreditCard}
              tone="amber"
              dir="ltr"
            />
          ) : (
            <EditableOneTimeFieldCard
              field="nationalCode"
              label="کد ملی"
              placeholder="۰۰۱۲۳۴۵۶۷۸"
              icon={CreditCard}
              onSaved={handleFieldSaved}
            />
          )}
          {user.email ? (
            <ProfileFieldCard
              label="ایمیل"
              value={user.email}
              icon={Mail}
              tone="sky"
              dir="ltr"
              mono
            />
          ) : (
            <EditableOneTimeFieldCard
              field="email"
              label="ایمیل"
              placeholder="name@example.com"
              icon={Mail}
              onSaved={handleFieldSaved}
            />
          )}
          <ProfileFieldCard
            label="تاریخ عضویت"
            value={formatPersianDateTime(user.createdAt)}
            icon={CalendarDays}
            tone="violet"
          />
          <ProfileFieldCard
            label="آخرین ورود به سیستم"
            value={formatPersianDateTime(user.lastLoginAt)}
            icon={CalendarDays}
            tone="rose"
          />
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
