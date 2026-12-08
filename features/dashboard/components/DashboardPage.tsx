"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BellRing,
  CalendarCheck2,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Ticket,
  UserRound,
} from "lucide-react";
import { RoleGuard, useAuth } from "@/features/auth";
import {
  getMyConsultations,
  type ConsultationRecord,
} from "@/features/consultations";
import {
  fetchMyNotifications,
  markNotificationAsRead,
  type UserNotificationItem,
} from "@/features/panel/services/panel.service";
import {
  fetchMyTickets,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_STYLES,
  type SupportTicketItem,
} from "@/features/support";
import { cn } from "@/lib/utils";
import {
  CONSULTATION_STATUS_LABELS,
  CONSULTATION_STATUS_STYLES,
  CONSULTATION_TYPE_LABELS,
} from "@/types/api.types";

interface CircularProgressProps {
  value: number;
  label: string;
  strokeClassName: string;
  trackClassName?: string;
  textClassName?: string;
}

function CircularProgress({
  value,
  label,
  strokeClassName,
  trackClassName = "stroke-muted/60",
  textClassName = "text-foreground",
}: CircularProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex size-16 shrink-0 items-center justify-center">
      <svg
        className="size-16 -rotate-90"
        viewBox="0 0 64 64"
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="5.5"
          className={trackClassName}
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(
            "transition-all duration-700 ease-out",
            strokeClassName
          )}
        />
      </svg>
      <span
        className={cn(
          "absolute text-xs font-extrabold tracking-tight",
          textClassName
        )}
      >
        {label}
      </span>
    </div>
  );
}

function PatientOverviewContent() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [notifications, setNotifications] = useState<UserNotificationItem[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  async function refreshAll() {
    setLoading(true);
    try {
      const [consultItems, ticketRes, notifRes] = await Promise.all([
        getMyConsultations().catch(() => [] as ConsultationRecord[]),
        fetchMyTickets({ limit: 50 }).catch(() => ({
          data: [] as SupportTicketItem[],
        })),
        fetchMyNotifications({ limit: 20 }).catch(() => ({
          data: [] as UserNotificationItem[],
        })),
      ]);
      setConsultations(consultItems);
      setTickets(ticketRes.data);
      setNotifications(notifRes.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([
      getMyConsultations().catch(() => [] as ConsultationRecord[]),
      fetchMyTickets({ limit: 50 }).catch(() => ({
        data: [] as SupportTicketItem[],
      })),
      fetchMyNotifications({ limit: 20 }).catch(() => ({
        data: [] as UserNotificationItem[],
      })),
    ])
      .then(([consultItems, ticketRes, notifRes]) => {
        if (cancelled) return;
        setConsultations(consultItems);
        setTickets(ticketRes.data);
        setNotifications(notifRes.data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) return null;

  const answeredTickets = tickets.filter((t) => t.status === "ANSWERED");
  const openTickets = tickets.filter((t) => t.status === "OPEN");
  const closedTickets = tickets.filter((t) => t.status === "CLOSED");

  const pendingConsultationsCount = consultations.filter(
    (c) => c.status === "PENDING"
  ).length;
  const confirmedConsultationsCount = consultations.filter(
    (c) => c.status === "CONFIRMED"
  ).length;

  const latestActiveConsultation =
    consultations.find((c) => c.status === "CONFIRMED") ??
    consultations.find((c) => c.status === "PENDING") ??
    consultations[0] ??
    null;

  const unreadNotifications = notifications.filter((n) => !n.isRead);

  // Visit circular progress calculation
  const visitProgress = !latestActiveConsultation
    ? 0
    : latestActiveConsultation.status === "COMPLETED"
      ? 100
      : latestActiveConsultation.status === "CONFIRMED"
        ? 75
        : latestActiveConsultation.status === "PENDING"
          ? 38
          : 0;

  const visitRingLabel = !latestActiveConsultation
    ? "۰٪"
    : `${visitProgress.toLocaleString("fa-IR")}٪`;

  // Ticket response circular progress calculation
  const resolvedOrAnsweredCount = answeredTickets.length + closedTickets.length;
  const ticketProgress =
    tickets.length === 0
      ? 0
      : Math.round((resolvedOrAnsweredCount / tickets.length) * 100);

  // Profile completeness circular progress calculation
  const profileChecks = [
    Boolean(user.phone),
    Boolean(user.fullName?.trim()),
    Boolean(user.nationalCode?.trim()),
    Boolean(user.email?.trim()),
  ];
  const completedFields = profileChecks.filter(Boolean).length;
  const profileProgress = Math.round(
    (completedFields / profileChecks.length) * 100
  );

  async function handleNotificationClick(notif: UserNotificationItem) {
    if (notif.isRead) return;
    try {
      await markNotificationAsRead(notif.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
      );
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      {/* Vibrant Hero Banner (Unified with StaffOverview) */}
      <section className="relative overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-xl shadow-primary/15 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-brand-bright/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/3 size-60 rounded-full bg-brand/25 blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              خوش آمدید، {user.fullName || "مراجع گرامی"}
            </h1>
            <p className="mt-1.5 text-xs leading-7 text-primary-foreground/80 sm:text-sm">
              خلاصه اعلان‌ها، پیشرفت نوبت ویزیت و وضعیت گفتگوی شما با کلینیک.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refreshAll()}
            disabled={loading}
            className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 px-4 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-foreground/20 disabled:opacity-50"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            <span>بروزرسانی آمار</span>
          </button>
        </div>
      </section>

      {/* Immediate Guided Callout when Patient has Booked Visits */}
      {!loading && consultations.length > 0 ? (
        <section className="rounded-3xl border-2 border-brand/35 bg-gradient-to-l from-brand-soft/65 via-card to-card p-5 shadow-sm shadow-brand/10 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3.5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-brand-foreground shadow-sm">
                <CalendarCheck2 className="size-6" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-extrabold text-foreground sm:text-lg">
                    شما {consultations.length.toLocaleString("fa-IR")} نوبت
                    ویزیت ثبت‌شده دارید
                  </h2>
                  <span className="rounded-full bg-brand/15 px-2.5 py-0.5 text-[11px] font-extrabold text-brand">
                    بخش «نوبت‌های من»
                  </span>
                </div>
                <p className="mt-1 text-xs leading-6 text-muted-foreground sm:text-sm">
                  برای مشاهده جزئیات کامل هر ویزیت، کد پیگیری، زمان حضور در مطب
                  و وضعیت تایید منشی، وارد بخش{" "}
                  <strong className="font-bold text-foreground">
                    «نوبت‌های من»
                  </strong>{" "}
                  از منوی سمت راست یا دکمه روبه‌رو شوید.
                </p>
              </div>
            </div>

            <Link
              href="/dashboard/consultations"
              className="btn-shiny inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand px-5 text-xs font-extrabold text-brand-foreground shadow-sm sm:text-sm"
            >
              <Stethoscope className="size-4" />
              <span>مشاهده نوبت‌های من</span>
              <ArrowLeft className="size-4" />
            </Link>
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {consultations.slice(0, 3).map((c) => (
              <Link
                key={c.id}
                href="/dashboard/consultations"
                className={cn(
                  "flex items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 transition-all hover:border-brand/50 hover:shadow-xs",
                  CONSULTATION_STATUS_STYLES[c.status].row
                )}
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-foreground">
                    {CONSULTATION_TYPE_LABELS[c.type]}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    کد پیگیری:{" "}
                    <span dir="ltr" className="font-mono font-bold text-foreground">
                      {c.trackingCode}
                    </span>
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold",
                    CONSULTATION_STATUS_STYLES[c.status].badge
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full",
                      CONSULTATION_STATUS_STYLES[c.status].dot
                    )}
                  />
                  <span>{CONSULTATION_STATUS_LABELS[c.status]}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Patient-Specific Progress Ring Cards (Distinct from Admin Panel) */}
      <section className="grid gap-5 md:grid-cols-3">
        {/* Card 1: Visit Journey & Circular Progress */}
        <Link
          href="/dashboard/consultations"
          className={cn(
            "group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-1 hover:border-brand/45 hover:shadow-xl hover:shadow-brand/10",
            (unreadNotifications.length > 0 ||
              pendingConsultationsCount > 0 ||
              confirmedConsultationsCount > 0) &&
              "animate-ticket-alert border-brand/40 ring-2 ring-brand/30 shadow-lg shadow-brand/10 motion-reduce:animate-none"
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -top-10 size-28 rounded-full bg-brand/8 blur-2xl"
          />

          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <CircularProgress
                value={visitProgress}
                label={visitRingLabel}
                strokeClassName="stroke-brand"
                trackClassName="stroke-brand/20"
                textClassName="text-brand"
              />

              <div className="flex flex-col items-end gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-card/90 px-3 py-1 text-[11px] font-bold text-brand shadow-xs">
                  <Stethoscope className="size-3.5" />
                  <span>
                    {consultations.length.toLocaleString("fa-IR")} نوبت ثبت‌شده
                  </span>
                </span>
                {unreadNotifications.length > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-extrabold text-brand-foreground">
                    <span className="size-1.5 animate-ping rounded-full bg-brand-foreground" />
                    <span>
                      {unreadNotifications.length.toLocaleString("fa-IR")} اعلان
                      زمان ویزیت
                    </span>
                  </span>
                ) : null}
              </div>
            </div>

            <h2 className="mt-5 text-base font-extrabold text-foreground">
              {latestActiveConsultation?.status === "CONFIRMED"
                ? "نوبت ویزیت شما تایید شده است"
                : latestActiveConsultation?.status === "PENDING"
                  ? "درخواست ویزیت در حال بررسی است"
                  : latestActiveConsultation?.status === "COMPLETED"
                    ? "آخرین ویزیت شما تکمیل شد"
                    : "مسیر رزرو و پیگیری ویزیت"}
            </h2>

            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
              {latestActiveConsultation?.queueNumber
                ? `شماره نوبت شما ${latestActiveConsultation.queueNumber.toLocaleString("fa-IR")} است • جزئیات ساعت حضور را ببینید.`
                : "وضعیت درخواست‌های ویزیت حضوری و آنلاین و زمان حضور در مطب."}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
              <span className="rounded-full bg-status-completed-soft px-2.5 py-0.5 text-status-completed">
                تاییدشده: {confirmedConsultationsCount.toLocaleString("fa-IR")}
              </span>
              <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-brand">
                در انتظار: {pendingConsultationsCount.toLocaleString("fa-IR")}
              </span>
            </div>
          </div>

          <div className="relative mt-5 flex items-center justify-between border-t border-brand/20 pt-3.5 text-xs font-bold text-brand">
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck2 className="size-4" />
              <span>مشاهده وضعیت نوبت‌های من</span>
            </span>
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </div>
        </Link>

        {/* Card 2: Tickets & Replies Circular Progress */}
        <Link
          href="/dashboard/tickets"
          className={cn(
            "group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-1 hover:border-status-ticket/45 hover:shadow-xl hover:shadow-status-ticket/10",
            answeredTickets.length > 0 &&
              "animate-ticket-alert border-status-ticket/45 ring-2 ring-status-ticket/30 shadow-lg shadow-status-ticket/10 motion-reduce:animate-none"
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -top-10 size-28 rounded-full bg-status-ticket/8 blur-2xl"
          />

          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <CircularProgress
                value={ticketProgress}
                label={`${ticketProgress.toLocaleString("fa-IR")}٪`}
                strokeClassName={
                  answeredTickets.length > 0
                    ? "stroke-status-completed"
                    : "stroke-status-ticket"
                }
                trackClassName="stroke-status-ticket/20"
                textClassName="text-foreground"
              />

              <div className="flex flex-col items-end gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-card/90 px-3 py-1 text-[11px] font-bold text-status-ticket shadow-xs">
                  <Ticket className="size-3.5" />
                  <span>
                    {tickets.length.toLocaleString("fa-IR")} تیکت ثبت‌شده
                  </span>
                </span>
                {answeredTickets.length > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-status-completed px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                    <CheckCircle2 className="size-3" />
                    <span>
                      {answeredTickets.length.toLocaleString("fa-IR")} پاسخ جدید
                    </span>
                  </span>
                ) : null}
              </div>
            </div>

            <h2 className="mt-5 text-base font-extrabold text-foreground">
              {answeredTickets.length > 0
                ? `${answeredTickets.length.toLocaleString("fa-IR")} پاسخ جدید از کلینیک دارید`
                : "گفتگو و تیکت‌های پشتیبانی"}
            </h2>

            <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
              <span className="rounded-full bg-status-completed-soft px-2.5 py-0.5 text-status-completed">
                پاسخ‌داده‌شده: {answeredTickets.length.toLocaleString("fa-IR")}
              </span>
              <span className="rounded-full bg-status-ticket-soft px-2.5 py-0.5 text-status-ticket">
                در انتظار: {openTickets.length.toLocaleString("fa-IR")}
              </span>
            </div>
          </div>

          <div className="relative mt-5 flex items-center justify-between border-t border-status-ticket/15 pt-3.5 text-xs font-bold text-status-ticket">
            <span className="inline-flex items-center gap-1.5">
              <MessageSquareText className="size-4" />
              <span>مشاهده تیکت‌های من</span>
            </span>
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </div>
        </Link>

        {/* Card 3: Profile Completeness Circular Progress */}
        <Link
          href="/dashboard/profile"
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-1 hover:border-indigo-500/45 hover:shadow-xl hover:shadow-indigo-500/10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -top-10 size-28 rounded-full bg-indigo-500/8 blur-2xl"
          />

          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <CircularProgress
                value={profileProgress}
                label={`${profileProgress.toLocaleString("fa-IR")}٪`}
                strokeClassName="stroke-indigo-600 dark:stroke-indigo-400"
                trackClassName="stroke-indigo-500/20"
                textClassName="text-indigo-700 dark:text-indigo-300"
              />

              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-card/90 px-3 py-1 text-[11px] font-bold text-indigo-700 shadow-xs dark:text-indigo-300">
                <ShieldCheck className="size-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>تکمیل پرونده</span>
              </span>
            </div>

            <h2 className="mt-5 text-base font-extrabold text-foreground">
              پرونده و اطلاعات من
            </h2>
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
              {completedFields === profileChecks.length
                ? "اطلاعات حساب کاربری شما به‌صورت کامل ثبت شده است."
                : `${completedFields.toLocaleString("fa-IR")} از ${profileChecks.length.toLocaleString("fa-IR")} مشخصه پرونده شما ثبت شده است.`}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
              <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-indigo-700 dark:text-indigo-300">
                {completedFields.toLocaleString("fa-IR")} از{" "}
                {profileChecks.length.toLocaleString("fa-IR")} مورد تکمیل
              </span>
            </div>
          </div>

          <div className="relative mt-5 flex items-center justify-between border-t border-indigo-500/20 pt-3.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="size-4" />
              <span>مشاهده اطلاعات حساب</span>
            </span>
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </div>
        </Link>
      </section>

      {/* Quick Live Previews (Unified 2-Column Layout with StaffOverview) */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Column 1: Latest Visit Notifications & Updates */}
        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <BellRing className="size-5 text-brand" />
              <h3 className="text-sm font-extrabold text-foreground">
                آخرین اعلان‌ها و وضعیت ویزیت‌ها
              </h3>
            </div>
            <Link
              href="/dashboard/consultations"
              className="relative py-0.5 text-xs font-bold text-brand after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-right after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform after:duration-300 hover:after:scale-x-100"
            >
              مشاهده همه
            </Link>
          </div>

          <div className="mt-4">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="size-5 animate-spin text-brand" />
              </div>
            ) : notifications.length > 0 ? (
              <ul className="space-y-2.5">
                {notifications.slice(0, 3).map((n) => (
                  <li key={n.id}>
                    <Link
                      href="/dashboard/consultations"
                      onClick={() => void handleNotificationClick(n)}
                      className={cn(
                        "flex items-start justify-between gap-3 rounded-2xl border p-3.5 transition-colors hover:border-brand/50",
                        !n.isRead
                          ? "border-brand/35 bg-brand-soft/45"
                          : "border-border bg-background/60"
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {!n.isRead ? (
                            <span className="size-2 shrink-0 rounded-full bg-brand" />
                          ) : null}
                          <p className="truncate text-xs font-bold text-foreground sm:text-sm">
                            {n.title}
                          </p>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-muted-foreground">
                          {n.body}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-bold text-primary">
                        {n.isRead ? "خوانده‌شده" : "جدید"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : consultations.length > 0 ? (
              <ul className="space-y-2.5">
                {consultations.slice(0, 3).map((c) => (
                  <li key={c.id}>
                    <Link
                      href="/dashboard/consultations"
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-2xl border border-border p-3.5 transition-colors hover:border-brand/50",
                        CONSULTATION_STATUS_STYLES[c.status].row
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-foreground sm:text-sm">
                          {CONSULTATION_TYPE_LABELS[c.type]}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          <span dir="ltr" className="font-mono">
                            {c.trackingCode}
                          </span>
                          {c.queueNumber
                            ? ` • نوبت ${c.queueNumber.toLocaleString("fa-IR")}`
                            : ""}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold",
                          CONSULTATION_STATUS_STYLES[c.status].badge
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 rounded-full",
                            CONSULTATION_STATUS_STYLES[c.status].dot
                          )}
                        />
                        <span>{CONSULTATION_STATUS_LABELS[c.status]}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-2 rounded-2xl bg-background/60 py-8 text-center">
                <Sparkles className="size-5 text-brand" />
                <p className="text-xs font-semibold text-muted-foreground">
                  اعلان یا نوبت ثبت‌شده‌ای وجود ندارد!
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Column 2: Recent Tickets */}
        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <MessageSquareText className="size-5 text-brand" />
              <h3 className="text-sm font-extrabold text-foreground">
                آخرین تیکت‌ها و پاسخ‌های کلینیک
              </h3>
            </div>
            <Link
              href="/dashboard/tickets"
              className="relative py-0.5 text-xs font-bold text-brand after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-right after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform after:duration-300 hover:after:scale-x-100"
            >
              مشاهده همه
            </Link>
          </div>

          <div className="mt-4">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="size-5 animate-spin text-brand" />
              </div>
            ) : tickets.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl bg-background/60 py-8 text-center">
                <Sparkles className="size-5 text-brand" />
                <p className="text-xs font-semibold text-muted-foreground">
                  هنوز تیکتی ثبت نکرده‌اید!
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {tickets.slice(0, 3).map((t) => (
                  <li key={t.id}>
                    <Link
                      href="/dashboard/tickets"
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-2xl border border-border p-3.5 transition-colors hover:border-brand/50",
                        TICKET_STATUS_STYLES[t.status].row
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-foreground sm:text-sm">
                          {t.subject}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          <span dir="ltr" className="font-mono">
                            {t.ticketCode}
                          </span>
                        </p>
                      </div>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold",
                          TICKET_STATUS_STYLES[t.status].badge
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 rounded-full",
                            TICKET_STATUS_STYLES[t.status].dot
                          )}
                        />
                        <span>{TICKET_STATUS_LABELS[t.status]}</span>
                      </span>
                    </Link>
                  </li>
                ))}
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
      <PatientOverviewContent />
    </RoleGuard>
  );
}
