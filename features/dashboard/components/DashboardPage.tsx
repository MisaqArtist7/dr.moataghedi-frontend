"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BellRing,
  CalendarClock,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Sparkles,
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

  const pendingConsultations = consultations.filter(
    (c) => c.status === "PENDING"
  );
  const confirmedConsultations = consultations.filter(
    (c) => c.status === "CONFIRMED"
  );
  const unreadNotifications = notifications.filter((n) => !n.isRead);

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
              خلاصه اعلان‌ها، وضعیت نوبت‌های ویزیت و پاسخ تیکت‌های شما در یک
              نگاه.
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

      {/* Actionable Shortcut & Notification Cards (Unified 3-Column Grid) */}
      <section className="grid gap-5 md:grid-cols-3">
        {/* Shortcut 1: Tickets Card (Exact same orange breakdown card as StaffOverview) */}
        <Link
          href="/dashboard/tickets"
          className={cn(
            "group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-status-ticket/30 border-r-4 border-r-status-ticket bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-status-ticket/60 hover:shadow-xl hover:shadow-primary/10",
            answeredTickets.length > 0 &&
              "animate-ticket-alert ring-2 ring-status-ticket/35 shadow-lg shadow-status-ticket/10 motion-reduce:animate-none"
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-status-ticket-soft text-status-ticket">
                <Ticket className="size-6" />
              </span>

              {answeredTickets.length > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-status-ticket/35 bg-status-ticket-soft px-3 py-1 text-xs font-extrabold text-status-ticket">
                  <span className="size-2 animate-pulse rounded-full bg-status-ticket" />
                  <span>
                    {answeredTickets.length.toLocaleString("fa-IR")} پاسخ جدید
                  </span>
                </span>
              ) : (
                <span className="rounded-full bg-status-ticket-soft px-3 py-1 text-xs font-bold text-status-ticket">
                  {tickets.length.toLocaleString("fa-IR")} تیکت
                </span>
              )}
            </div>

            <h2 className="mt-5 text-base font-extrabold text-foreground">
              {answeredTickets.length > 0
                ? `کلینیک به ${answeredTickets.length.toLocaleString("fa-IR")} تیکت شما پاسخ داده است`
                : "تیکت‌های من"}
            </h2>

            <ul className="mt-3.5 space-y-2 rounded-2xl border border-status-ticket/20 bg-status-ticket-soft/45 p-3 text-xs">
              <li className="flex items-center justify-between">
                <span className="text-muted-foreground">تعداد کل تیکت‌ها</span>
                <span className="font-extrabold text-status-ticket">
                  {tickets.length.toLocaleString("fa-IR")}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2 rounded-full bg-status-completed" />
                  <span>پاسخ داده شده</span>
                </span>
                <span className="font-extrabold text-status-completed">
                  {answeredTickets.length.toLocaleString("fa-IR")}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2 rounded-full bg-status-ticket" />
                  <span>در انتظار پاسخ</span>
                </span>
                <span className="font-extrabold text-status-ticket">
                  {openTickets.length.toLocaleString("fa-IR")}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2 rounded-full bg-muted-foreground" />
                  <span>بسته شده</span>
                </span>
                <span className="font-extrabold text-muted-foreground">
                  {closedTickets.length.toLocaleString("fa-IR")}
                </span>
              </li>
            </ul>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-3.5 text-xs font-bold text-status-ticket">
            <span>ورود به صفحه تیکت‌های من</span>
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </div>
        </Link>

        {/* Shortcut 2: My Consultations & Visit Status */}
        <Link
          href="/dashboard/consultations"
          className={cn(
            "group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border border-r-4 bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/10",
            unreadNotifications.length > 0 || confirmedConsultations.length > 0
              ? "border-r-brand"
              : "border-r-status-completed"
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                {unreadNotifications.length > 0 ? (
                  <BellRing className="size-6" />
                ) : (
                  <CalendarClock className="size-6" />
                )}
              </span>

              {unreadNotifications.length > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-extrabold text-primary">
                  <span className="size-2 animate-pulse rounded-full bg-brand" />
                  <span>
                    {unreadNotifications.length.toLocaleString("fa-IR")} اعلان
                    نوبت
                  </span>
                </span>
              ) : (
                <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-extrabold text-primary">
                  {confirmedConsultations.length.toLocaleString("fa-IR")} تایید
                  شده
                </span>
              )}
            </div>

            <h2 className="mt-5 text-base font-extrabold text-foreground">
              {unreadNotifications.length > 0
                ? "زمان ویزیت شما تعیین شده است"
                : confirmedConsultations.length > 0
                  ? `${confirmedConsultations.length.toLocaleString("fa-IR")} نوبت ویزیت تاییدشده دارید`
                  : pendingConsultations.length > 0
                    ? `${pendingConsultations.length.toLocaleString("fa-IR")} نوبت در انتظار بررسی منشی است`
                    : "نوبت‌های ویزیت من"}
            </h2>
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
              مجموع {consultations.length.toLocaleString("fa-IR")} درخواست ویزیت
              حضوری و آنلاین ثبت‌شده برای شما • مشاهده ساعت حضور و شماره نوبت.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-3.5 text-xs font-bold text-brand">
            <span>مشاهده وضعیت نوبت‌های من</span>
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </div>
        </Link>

        {/* Shortcut 3: Profile & Quick Account Info */}
        <Link
          href="/dashboard/profile"
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border border-r-4 border-r-primary bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/10"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                <UserRound className="size-6" />
              </span>
              <span
                dir="ltr"
                className="rounded-full bg-secondary px-3 py-1 font-mono text-xs font-extrabold text-primary"
              >
                {user.phone}
              </span>
            </div>

            <h2 className="mt-5 text-base font-extrabold text-foreground">
              اطلاعات حساب کاربری
            </h2>
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
              مشاهده مشخصات ثبت‌شده در کلینیک و دسترسی سریع به تنظیمات پروفایل
              شما.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-3.5 text-xs font-bold text-brand">
            <span>مشاهده اطلاعات من</span>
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
