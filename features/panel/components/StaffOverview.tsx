"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import {
  fetchAllTickets,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_STYLES,
  type SupportTicketItem,
} from "@/features/support";
import { cn } from "@/lib/utils";
import {
  CONSULTATION_STATUS_LABELS,
  CONSULTATION_STATUS_STYLES,
  type AuthUser,
} from "@/types/api.types";
import {
  fetchAllConsultations,
  fetchAllUsers,
  type StaffConsultationItem,
} from "../services/panel.service";
import { countNewUsers } from "../utils/seen-users";

interface StaffOverviewProps {
  mode: "admin" | "secretary";
}

export function StaffOverview({ mode }: StaffOverviewProps) {
  const { user } = useAuth();
  const isAdmin = mode === "admin";

  const [consultations, setConsultations] = useState<StaffConsultationItem[]>(
    []
  );
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);

  async function refreshAll() {
    setLoading(true);
    try {
      const [cRes, tRes, uRes] = await Promise.all([
        fetchAllConsultations({ limit: 50 }).catch(() => ({
          data: [] as StaffConsultationItem[],
        })),
        fetchAllTickets({ limit: 50 }).catch(() => ({
          data: [] as SupportTicketItem[],
        })),
        fetchAllUsers({ limit: 50 }).catch(() => ({
          data: [] as AuthUser[],
        })),
      ]);
      setConsultations(cRes.data);
      setTickets(tRes.data);
      setUsers(uRes.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAllConsultations({ limit: 50 }).catch(() => ({
        data: [] as StaffConsultationItem[],
      })),
      fetchAllTickets({ limit: 50 }).catch(() => ({
        data: [] as SupportTicketItem[],
      })),
      fetchAllUsers({ limit: 50 }).catch(() => ({
        data: [] as AuthUser[],
      })),
    ])
      .then(([cRes, tRes, uRes]) => {
        if (cancelled) return;
        setConsultations(cRes.data);
        setTickets(tRes.data);
        setUsers(uRes.data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const openTickets = tickets.filter((t) => t.status === "OPEN");
  const answeredTickets = tickets.filter((t) => t.status === "ANSWERED");
  const closedTickets = tickets.filter((t) => t.status === "CLOSED");
  const pendingConsultations = consultations.filter(
    (c) => c.status === "PENDING"
  );
  const newUsersCount = countNewUsers(users);

  return (
    <div className="space-y-6">
      {/* Vibrant Hero Banner */}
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
              خوش آمدید، {user?.fullName || (isAdmin ? "مدیر سیستم" : "منشی مطب")}
            </h1>
            <p className="mt-1.5 text-xs leading-7 text-primary-foreground/80 sm:text-sm">
              خلاصه وضعیت امروز کلینیک و اعلان‌های نیازمند بررسی شما در یک نگاه.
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

      {/* Actionable Shortcut & Notification Cards */}
      <section className="grid gap-5 md:grid-cols-3">
        {/* Shortcut 1: Tickets Card (Orange Theme + Gentle Float Animation When Unanswered) */}
        <Link
          href="/admin/tickets"
          className={cn(
            "group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-status-ticket/30 border-r-4 border-r-status-ticket bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-status-ticket/60 hover:shadow-xl hover:shadow-primary/10",
            openTickets.length > 0 &&
              "animate-ticket-alert ring-2 ring-status-ticket/35 shadow-lg shadow-status-ticket/10 motion-reduce:animate-none"
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-status-ticket-soft text-status-ticket">
                <Ticket className="size-6" />
              </span>

              {openTickets.length > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-status-ticket/35 bg-status-ticket-soft px-3 py-1 text-xs font-extrabold text-status-ticket">
                  <span className="size-2 animate-pulse rounded-full bg-status-ticket" />
                  <span>
                    {openTickets.length.toLocaleString("fa-IR")} تیکت جدید
                  </span>
                </span>
              ) : (
                <span className="rounded-full bg-status-ticket-soft px-3 py-1 text-xs font-bold text-status-ticket">
                  بدون بی‌پاسخ
                </span>
              )}
            </div>

            <h2 className="mt-5 text-base font-extrabold text-foreground">
              {openTickets.length > 0
                ? `شما ${openTickets.length.toLocaleString("fa-IR")} تیکت در انتظار پاسخ دارید`
                : "تیکت‌های مراجعین"}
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
                  <span className="size-2 rounded-full bg-status-ticket" />
                  <span>پاسخ داده نشده</span>
                </span>
                <span className="font-extrabold text-status-ticket">
                  {openTickets.length.toLocaleString("fa-IR")}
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
            <span>ورود به صفحه تیکت‌ها</span>
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </div>
        </Link>

        {/* Shortcut 2: Pending Consultations */}
        <Link
          href="/admin/consultations"
          className={cn(
            "group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-r-4 bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/10",
            pendingConsultations.length > 0
              ? "animate-ticket-alert border-brand/40 border-r-brand ring-2 ring-brand/30 shadow-lg shadow-brand/10 motion-reduce:animate-none"
              : "border-border border-r-status-completed"
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <CalendarClock className="size-6" />
              </span>

              {pendingConsultations.length > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/35 bg-brand-soft px-3 py-1 text-xs font-extrabold text-brand">
                  <span className="size-2 animate-pulse rounded-full bg-brand" />
                  <span>
                    {pendingConsultations.length.toLocaleString("fa-IR")} در
                    انتظار بررسی
                  </span>
                </span>
              ) : (
                <span className="rounded-full bg-status-completed-soft px-3 py-1 text-xs font-bold text-status-completed">
                  همه بررسی شدند
                </span>
              )}
            </div>

            <h2 className="mt-5 text-base font-extrabold text-foreground">
              {pendingConsultations.length > 0
                ? `${pendingConsultations.length.toLocaleString("fa-IR")} نوبت مشاوره منتظر تایید است`
                : "همه نوبت‌های مشاوره بررسی شده‌اند"}
            </h2>
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
              مجموع {consultations.length.toLocaleString("fa-IR")} درخواست
              مشاوره حضوری و آنلاین ثبت‌شده در سیستم.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-3.5 text-xs font-bold text-brand">
            <span>مدیریت نوبت‌های مشاوره</span>
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </div>
        </Link>

        {/* Shortcut 3: Users & Roles */}
        <Link
          href="/admin/users"
          className={cn(
            "group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-r-4 bg-card p-6 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/10",
            newUsersCount > 0
              ? "animate-ticket-alert border-indigo-400/50 border-r-indigo-600 ring-2 ring-indigo-500/30 shadow-lg shadow-indigo-500/10 motion-reduce:animate-none"
              : "border-border border-r-primary"
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <span
                className={cn(
                  "flex size-12 items-center justify-center rounded-2xl",
                  newUsersCount > 0
                    ? "bg-indigo-50 text-indigo-600"
                    : "bg-secondary text-primary"
                )}
              >
                <Users className="size-6" />
              </span>

              {newUsersCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300 bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">
                  <span className="size-2 animate-pulse rounded-full bg-indigo-600" />
                  <span>
                    {newUsersCount.toLocaleString("fa-IR")} کاربر جدید
                  </span>
                </span>
              ) : (
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-extrabold text-primary">
                  {users.length.toLocaleString("fa-IR")} کاربر
                </span>
              )}
            </div>

            <h2 className="mt-5 text-base font-extrabold text-foreground">
              {newUsersCount > 0
                ? `${newUsersCount.toLocaleString("fa-IR")} کاربر جدید ثبت‌نام کرده است`
                : isAdmin
                  ? "مدیریت کاربران و نقش‌ها"
                  : "لیست کاربران کلینیک"}
            </h2>
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
              {isAdmin
                ? `مجموع ${users.length.toLocaleString("fa-IR")} کاربر • مشاهده مراجعین، تغییر نقش دسترسی و مدیریت وضعیت حساب‌ها.`
                : `مجموع ${users.length.toLocaleString("fa-IR")} کاربر • مشاهده اطلاعات مراجعین ثبت‌نام‌شده در سامانه کلینیک.`}
            </p>
          </div>

          <div
            className={cn(
              "mt-5 flex items-center justify-between border-t border-border/80 pt-3.5 text-xs font-bold",
              newUsersCount > 0 ? "text-indigo-700" : "text-brand"
            )}
          >
            <span>مشاهده لیست کاربران</span>
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </div>
        </Link>
      </section>

      {/* Quick Live Previews */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Open Tickets */}
        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <MessageSquareText className="size-5 text-brand" />
              <h3 className="text-sm font-extrabold text-foreground">
                آخرین تیکت‌های در انتظار پاسخ
              </h3>
            </div>
            <Link
              href="/admin/tickets"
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
            ) : openTickets.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl bg-background/60 py-8 text-center">
                <Sparkles className="size-5 text-brand" />
                <p className="text-xs font-semibold text-muted-foreground">
                  تیکت بی‌پاسخی وجود ندارد!
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {openTickets.slice(0, 3).map((t) => (
                  <li key={t.id}>
                    <Link
                      href="/admin/tickets"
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
                          {t.user?.fullName || t.user?.phone || "مراجع"} •{" "}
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

        {/* Recent Pending Consultations */}
        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <CalendarClock className="size-5 text-brand" />
              <h3 className="text-sm font-extrabold text-foreground">
                آخرین نوبت‌های در انتظار بررسی
              </h3>
            </div>
            <Link
              href="/admin/consultations"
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
            ) : pendingConsultations.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl bg-background/60 py-8 text-center">
                <Sparkles className="size-5 text-brand" />
                <p className="text-xs font-semibold text-muted-foreground">
                  نوبت بررسی‌نشده‌ای وجود ندارد!
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {pendingConsultations.slice(0, 3).map((c) => (
                  <li key={c.id}>
                    <Link
                      href="/admin/consultations"
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-2xl border border-border p-3.5 transition-colors hover:border-brand/50",
                        CONSULTATION_STATUS_STYLES[c.status].row
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-foreground sm:text-sm">
                          {c.fullName}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          <span dir="ltr" className="font-mono">
                            {c.trackingCode}
                          </span>{" "}
                          • {c.phone}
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
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
