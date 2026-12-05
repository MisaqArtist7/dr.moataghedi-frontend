"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck2,
  CalendarClock,
  Loader2,
  LogOut,
  MessageSquareText,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ROLE_LABELS, RoleGuard, useAuth } from "@/features/auth";
import {
  getMyConsultations,
  type ConsultationRecord,
} from "@/features/consultations";
import {
  fetchMySupportQuestions,
  SUPPORT_STATUS_LABELS,
  type SupportQuestionItem,
} from "@/features/support";
import { cn } from "@/lib/utils";
import {
  CONSULTATION_STATUS_LABELS,
  CONSULTATION_STATUS_STYLES,
  CONSULTATION_TYPE_LABELS,
} from "@/types/api.types";

function PatientDashboardContent() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [questions, setQuestions] = useState<SupportQuestionItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([
      getMyConsultations().catch(() => [] as ConsultationRecord[]),
      fetchMySupportQuestions(user.id).catch(() => [] as SupportQuestionItem[]),
    ])
      .then(([consultItems, questionItems]) => {
        if (!cancelled) {
          setConsultations(consultItems);
          setQuestions(questionItems);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingList(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) return null;

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="size-3.5 text-brand" />
            <span>{ROLE_LABELS[user.role]}</span>
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-foreground sm:text-3xl">
            خوش آمدید، {user.fullName || "کاربر گرامی"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            مدیریت اطلاعات حساب و پیگیری نوبت‌های مشاوره شما در کلینیک دکتر
            بابک معتقدی.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/consultation"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-10 rounded-xl px-4 text-xs font-semibold sm:text-sm"
            )}
          >
            <CalendarCheck2 className="size-4" />
            <span>رزرو مشاوره جدید</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              void logout().then(() => router.replace("/"));
            }}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20 sm:text-sm"
          >
            <LogOut className="size-4" />
            <span>خروج از سیستم</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        {/* Profile Card */}
        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 lg:col-span-4">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <UserRound className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-foreground">
                اطلاعات حساب کاربری
              </h2>
              <p className="text-xs text-muted-foreground">مشخصات ثبت‌شده</p>
            </div>
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">نام و نام خانوادگی</dt>
              <dd className="font-bold text-foreground">
                {user.fullName || "ثبت نشده"}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Phone className="size-3.5 text-brand" />
                <span>شماره موبایل</span>
              </dt>
              <dd dir="ltr" className="font-mono font-bold text-foreground">
                {user.phone}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">نقش کاربری</dt>
              <dd className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                {ROLE_LABELS[user.role]}
              </dd>
            </div>
          </dl>
        </section>

        {/* My Consultations Card */}
        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 lg:col-span-8">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <CalendarClock className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-foreground">
                  نوبت‌های مشاوره من
                </h2>
                <p className="text-xs text-muted-foreground">
                  وضعیت درخواست‌های ثبت‌شده با حساب کاربری شما
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5">
            {loadingList ? (
              <div className="flex items-center justify-center gap-2 py-10 text-xs text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-brand" />
                <span>در حال دریافت نوبت‌ها...</span>
              </div>
            ) : consultations.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-background/60 px-6 py-10 text-center">
                <p className="text-sm font-semibold text-foreground">
                  هنوز درخواست مشاوره‌ای ثبت نکرده‌اید
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  برای دریافت مشاوره حضوری یا آنلاین با دکتر بابک معتقدی اقدام
                  کنید.
                </p>
                <Link
                  href="/consultation"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "mt-4 h-10 rounded-xl px-5 text-xs font-semibold"
                  )}
                >
                  ثبت درخواست مشاوره
                </Link>
              </div>
            ) : (
              <ul className="space-y-3">
                {consultations.map((item) => {
                  const statusStyle = CONSULTATION_STATUS_STYLES[item.status];
                  return (
                    <li
                      key={item.id}
                      className={cn(
                        "flex flex-col justify-between gap-3 rounded-2xl border border-border p-4 sm:flex-row sm:items-center",
                        statusStyle.row
                      )}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            dir="ltr"
                            className="rounded-lg bg-card px-2.5 py-0.5 font-mono text-xs font-bold text-primary shadow-xs"
                          >
                            {item.trackingCode}
                          </span>
                          <span className="text-xs font-medium text-muted-foreground">
                            {CONSULTATION_TYPE_LABELS[item.type]}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-foreground">
                          {item.fullName}
                        </p>
                      </div>

                      <span
                        className={cn(
                          "inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold",
                          statusStyle.badge
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn("size-2 rounded-full", statusStyle.dot)}
                        />
                        <span>{CONSULTATION_STATUS_LABELS[item.status]}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
        {/* My Support Questions & Replies */}
        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 lg:col-span-12">
          <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <MessageSquareText className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-foreground">
                  سوالات و پاسخ‌های من
                </h2>
                <p className="text-xs text-muted-foreground">
                  سوالات اختصاصی ارسال‌شده به تیم کلینیک و پاسخ ثبت‌شده توسط
                  ادمین/پزشک
                </p>
              </div>
            </div>

            <Link
              href="/support"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-9 w-fit rounded-xl border-border bg-background px-3.5 text-xs font-semibold text-foreground"
              )}
            >
              ارسال سوال جدید
            </Link>
          </div>

          <div className="mt-5">
            {loadingList ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-brand" />
                <span>در حال دریافت سوالات...</span>
              </div>
            ) : questions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-background/60 px-6 py-8 text-center">
                <p className="text-sm font-semibold text-foreground">
                  هنوز سوال اختصاصی ارسال نکرده‌اید
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  اگر سوالی دارید که در دستیار هوشمند نبود، می‌توانید از صفحه
                  پشتیبانی بپرسید.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {questions.map((q) => {
                  const isAnswered = q.status === "ANSWERED";
                  return (
                    <li
                      key={q.id}
                      className={cn(
                        "rounded-2xl border border-border border-r-4 p-4",
                        isAnswered
                          ? "border-r-status-completed bg-status-completed-soft/30"
                          : "border-r-status-pending bg-status-pending-soft/30"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-foreground">
                          {q.subject}
                        </h3>
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                            isAnswered
                              ? "border-status-completed/30 bg-status-completed-soft text-status-completed"
                              : "border-status-pending/30 bg-status-pending-soft text-status-pending"
                          )}
                        >
                          {SUPPORT_STATUS_LABELS[q.status]}
                        </span>
                      </div>

                      <p className="mt-2 text-xs leading-6 text-muted-foreground">
                        {q.question}
                      </p>

                      {q.answer ? (
                        <div className="mt-3 rounded-xl border border-brand/25 bg-card p-3.5 text-xs leading-7 text-foreground">
                          <p className="mb-1 font-bold text-brand">
                            پاسخ کلینیک:
                          </p>
                          <p className="whitespace-pre-line text-justify">
                            {q.answer}
                          </p>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export function DashboardPage() {
  return (
    <RoleGuard allowedRoles={["USER"]} redirectWrongRole>
      <PatientDashboardContent />
    </RoleGuard>
  );
}
