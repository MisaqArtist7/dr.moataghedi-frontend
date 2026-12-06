"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BellRing,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  MessageSquareText,
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { RoleGuard, useAuth } from "@/features/auth";
import {
  getMyConsultations,
  type ConsultationRecord,
} from "@/features/consultations";
import {
  fetchMyTickets,
  type SupportTicketItem,
} from "@/features/support";
import { cn } from "@/lib/utils";
import {
  CONSULTATION_STATUS_LABELS,
  CONSULTATION_STATUS_STYLES,
  CONSULTATION_TYPE_LABELS,
  NOSE_TYPE_LABELS,
} from "@/types/api.types";

function formatPersianDate(
  iso?: string | null,
  includeTime = false
): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "long",
      day: "numeric",
      ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

function PatientDashboardContent() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([
      getMyConsultations().catch(() => [] as ConsultationRecord[]),
      fetchMyTickets({ limit: 50 })
        .then((r) => r.data)
        .catch(() => [] as SupportTicketItem[]),
    ])
      .then(([consultItems, ticketItems]) => {
        if (!cancelled) {
          setConsultations(consultItems);
          setTickets(ticketItems);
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

  const activeConsultations = consultations.filter(
    (c) => c.status === "PENDING" || c.status === "CONFIRMED"
  );
  const confirmedConsultations = consultations.filter(
    (c) => c.status === "CONFIRMED"
  );
  const answeredTickets = tickets.filter((t) => t.status === "ANSWERED");
  const openTickets = tickets.filter((t) => t.status === "OPEN");

  return (
    <div className="space-y-6">
      {/* Vibrant Luxury Welcome Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-xl shadow-primary/15 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-brand-bright/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/3 size-60 rounded-full bg-brand/25 blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary-foreground/15 bg-primary-foreground/10 px-3 py-1 text-xs font-semibold text-brand-bright">
              <Sparkles className="size-3.5" />
              <span>خوش آمدید به کلینیک دکتر بابک معتقدی</span>
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              سلام {user.fullName || "عزیز"}
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-7 text-primary-foreground/80 sm:text-sm">
              اعلان‌های جدید، وضعیت نوبت‌های مشاوره و پاسخ تیکت‌های شما در یک
              نگاه.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/consultation"
              className={cn(
                buttonVariants({ variant: "secondary", size: "lg" }),
                "h-11 rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-sm hover:bg-brand-bright sm:text-sm"
              )}
            >
              <CalendarCheck2 className="size-4" />
              <span>رزرو مشاوره جدید</span>
            </Link>
            <Link
              href="/support"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 px-4 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-foreground/20 sm:text-sm"
            >
              <MessageSquarePlus className="size-4 text-brand-bright" />
              <span>ثبت تیکت</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Actionable Notification & Shortcut Cards (Mirrors Admin UX) */}
      <section className="grid gap-5 md:grid-cols-2">
        {/* Notification Shortcut 1: Tickets & Clinic Replies */}
        <Link
          href="/dashboard/tickets"
          className={cn(
            "group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border border-r-4 bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/10",
            answeredTickets.length > 0
              ? "border-r-status-completed"
              : openTickets.length > 0
                ? "border-r-status-pending"
                : "border-r-brand"
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <span
                className={cn(
                  "flex size-12 items-center justify-center rounded-2xl",
                  answeredTickets.length > 0
                    ? "bg-status-completed-soft text-status-completed"
                    : openTickets.length > 0
                      ? "bg-status-pending-soft text-status-pending"
                      : "bg-brand-soft text-brand"
                )}
              >
                {answeredTickets.length > 0 ? (
                  <BellRing className="size-6" />
                ) : (
                  <MessageSquareText className="size-6" />
                )}
              </span>

              {answeredTickets.length > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-status-completed/30 bg-status-completed-soft px-3 py-1 text-xs font-extrabold text-status-completed">
                  <span className="size-2 animate-pulse rounded-full bg-status-completed" />
                  <span>{answeredTickets.length} پاسخ جدید</span>
                </span>
              ) : openTickets.length > 0 ? (
                <span className="rounded-full bg-status-pending-soft px-3 py-1 text-xs font-bold text-status-pending">
                  {openTickets.length} در انتظار پاسخ
                </span>
              ) : (
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">
                  {tickets.length} تیکت
                </span>
              )}
            </div>

            <h2 className="mt-5 text-base font-extrabold text-foreground">
              {answeredTickets.length > 0
                ? `کلینیک به ${answeredTickets.length} تیکت شما پاسخ داده است`
                : openTickets.length > 0
                  ? `${openTickets.length} تیکت شما در انتظار بررسی منشی است`
                  : "تیکت‌ها و گفتگوی مستقیم با کلینیک"}
            </h2>
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
              مشاهده تیکت‌های پاسخ داده‌شده، باز و بسته‌شده، ارسال پیام تکمیلی و
              مدیریت گفتگوها.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-3.5 text-xs font-bold text-brand">
            <span>ورود به صفحه تیکت‌های من</span>
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </div>
        </Link>

        {/* Notification Shortcut 2: Consultations */}
        <Link
          href="/consultation"
          className={cn(
            "group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border border-r-4 bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/10",
            confirmedConsultations.length > 0
              ? "border-r-status-confirmed"
              : "border-r-brand"
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                {confirmedConsultations.length > 0 ? (
                  <CheckCircle2 className="size-6" />
                ) : (
                  <CalendarClock className="size-6" />
                )}
              </span>

              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-extrabold text-primary">
                {activeConsultations.length} نوبت فعال
              </span>
            </div>

            <h2 className="mt-5 text-base font-extrabold text-foreground">
              {confirmedConsultations.length > 0
                ? `${confirmedConsultations.length} نوبت مشاوره شما تایید شده است`
                : activeConsultations.length > 0
                  ? `${activeConsultations.length} درخواست مشاوره در حال بررسی است`
                  : "رزرو نوبت مشاوره حضوری یا آنلاین"}
            </h2>
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
              مجموع {consultations.length} نوبت ثبت‌شده در حساب شما • امکان ثبت
              درخواست جدید یا پیگیری با کد رهگیری.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-3.5 text-xs font-bold text-brand">
            <span>رزرو نوبت مشاوره جدید</span>
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </div>
        </Link>
      </section>

      {/* My Consultations List */}
      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5">
        <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <CalendarClock className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-foreground">
                نوبت‌های مشاوره من
              </h2>
              <p className="text-xs text-muted-foreground">
                لیست نوبت‌های حضوری و آنلاین ثبت‌شده برای شما
              </p>
            </div>
          </div>

          <Link
            href="/consultation"
            className="inline-flex h-9 w-fit items-center gap-1.5 rounded-xl bg-brand-soft px-3.5 text-xs font-bold text-primary transition-colors hover:bg-brand hover:text-brand-foreground"
          >
            <CalendarCheck2 className="size-3.5" />
            <span>نوبت جدید</span>
          </Link>
        </div>

        <div className="mt-5">
          {loadingList ? (
            <div className="flex items-center justify-center gap-2 py-10 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-brand" />
              <span>در حال دریافت نوبت‌ها...</span>
            </div>
          ) : consultations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-background/60 px-6 py-10 text-center">
              <p className="text-sm font-bold text-foreground">
                هنوز درخواست مشاوره‌ای ثبت نکرده‌اید
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                برای دریافت مشاوره تخصصی با دکتر بابک معتقدی اولین نوبت خود را
                ثبت کنید.
              </p>
              <Link
                href="/consultation"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "mt-4 h-10 rounded-xl bg-brand px-5 text-xs font-semibold text-brand-foreground hover:bg-brand-bright"
                )}
              >
                ثبت درخواست مشاوره
              </Link>
            </div>
          ) : (
            <ul className="grid gap-3.5 md:grid-cols-2">
              {consultations.map((item) => {
                const statusStyle = CONSULTATION_STATUS_STYLES[item.status];
                const dateLabel = formatPersianDate(
                  item.scheduledAt || item.preferredDate || item.createdAt,
                  Boolean(item.scheduledAt)
                );
                const TypeIcon = item.type === "ONLINE" ? Video : Stethoscope;

                return (
                  <li
                    key={item.id}
                    className={cn(
                      "flex flex-col justify-between gap-4 rounded-2xl border border-border p-4 transition-all hover:shadow-md hover:shadow-primary/5",
                      statusStyle.row
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-brand shadow-xs">
                          <TypeIcon className="size-4.5" />
                        </span>
                        <div>
                          <p className="text-sm font-extrabold text-foreground">
                            {CONSULTATION_TYPE_LABELS[item.type]}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span
                              dir="ltr"
                              className="rounded-md bg-card px-2 py-0.5 font-mono text-[11px] font-bold text-primary shadow-xs"
                            >
                              {item.trackingCode}
                            </span>
                            {item.noseType ? (
                              <span>• {NOSE_TYPE_LABELS[item.noseType]}</span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold",
                          statusStyle.badge
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn("size-2 rounded-full", statusStyle.dot)}
                        />
                        <span>{CONSULTATION_STATUS_LABELS[item.status]}</span>
                      </span>
                    </div>

                    {item.status === "CANCELLED" ? (
                      <div className="rounded-xl border border-destructive/25 bg-destructive/10 px-3 py-2 text-[11px] font-semibold text-destructive">
                        این نوبت لغو شده است. در صورت نیاز می‌توانید نوبت جدید ثبت کنید.
                      </div>
                    ) : (
                      <div className="space-y-2 rounded-xl border border-border/60 bg-card/80 p-3">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-foreground">
                            مرحله فعلی نوبت
                          </span>
                          <span className="font-semibold text-brand">
                            {item.status === "PENDING"
                              ? "مرحله ۲ از ۳: در انتظار بررسی منشی"
                              : item.status === "CONFIRMED"
                                ? "مرحله ۳ از ۳: تایید شده و آماده ویزیت"
                                : "تکمیل‌شده (انجام شده)"}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { label: "ثبت درخواست", done: true },
                            {
                              label: "بررسی منشی",
                              done:
                                item.status === "CONFIRMED" ||
                                item.status === "COMPLETED",
                              active: item.status === "PENDING",
                            },
                            {
                              label:
                                item.status === "COMPLETED"
                                  ? "انجام ویزیت"
                                  : "تایید نهایی",
                              done: item.status === "COMPLETED",
                              active: item.status === "CONFIRMED",
                            },
                          ].map((step) => (
                            <div key={step.label} className="space-y-1">
                              <div
                                className={cn(
                                  "h-1.5 w-full rounded-full transition-colors",
                                  step.done
                                    ? "bg-emerald-500"
                                    : step.active
                                      ? "animate-pulse bg-brand"
                                      : "bg-muted"
                                )}
                              />
                              <p
                                className={cn(
                                  "truncate text-[10px] font-semibold",
                                  step.done
                                    ? "text-emerald-700 dark:text-emerald-300"
                                    : step.active
                                      ? "text-brand"
                                      : "text-muted-foreground"
                                )}
                              >
                                {step.label}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.scheduledAt || item.queueNumber || item.clinicMessage ? (
                      <div className="space-y-1.5 rounded-xl border border-brand/30 bg-brand-soft/60 px-3.5 py-2.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-primary">
                            {item.type === "IN_PERSON"
                              ? "زمان حضور در مطب"
                              : "زمان ویزیت آنلاین"}
                          </span>
                          {item.queueNumber !== null &&
                          item.queueNumber !== undefined ? (
                            <span className="rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-extrabold text-brand-foreground">
                              نوبت شماره{" "}
                              {item.queueNumber.toLocaleString("fa-IR")}
                            </span>
                          ) : null}
                        </div>
                        {item.clinicMessage ? (
                          <p className="text-[11px] leading-6 text-foreground">
                            {item.clinicMessage}
                          </p>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                      <span>
                        {item.type === "ONLINE"
                          ? "ویزیت آنلاین (۳۰۰,۰۰۰ تومان)"
                          : "پرداخت در مطب (۳۰۰,۰۰۰ تومان)"}
                      </span>
                      {dateLabel ? (
                        <span>
                          {item.scheduledAt ? "زمان تاییدشده: " : "تاریخ ثبت: "}
                          <strong className="font-semibold text-foreground">
                            {dateLabel}
                          </strong>
                        </span>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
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
