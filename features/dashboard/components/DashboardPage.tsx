"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck2,
  CalendarClock,
  ChevronDown,
  Loader2,
  LogOut,
  MessageSquareText,
  Phone,
  SendHorizontal,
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
  fetchMyTicketById,
  fetchMyTickets,
  sendPatientTicketMessage,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_STYLES,
  type SupportTicketItem,
} from "@/features/support";
import { ApiError } from "@/lib/api-client";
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
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const [ticketDetails, setTicketDetails] = useState<
    Record<string, SupportTicketItem>
  >({});
  const [loadingTicketId, setLoadingTicketId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [sendingTicketId, setSendingTicketId] = useState<string | null>(null);
  const [ticketError, setTicketError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([
      getMyConsultations().catch(() => [] as ConsultationRecord[]),
      fetchMyTickets({ limit: 30 })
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

  async function handleToggleTicket(ticketId: string) {
    setTicketError(null);
    if (expandedTicketId === ticketId) {
      setExpandedTicketId(null);
      return;
    }

    setExpandedTicketId(ticketId);
    setLoadingTicketId(ticketId);
    try {
      const full = await fetchMyTicketById(ticketId);
      setTicketDetails((prev) => ({ ...prev, [ticketId]: full }));
    } catch (err) {
      setTicketError(
        err instanceof ApiError
          ? err.message
          : "دریافت جزئیات گفتگو با خطا مواجه شد."
      );
    } finally {
      setLoadingTicketId(null);
    }
  }

  async function handleSendFollowUp(ticketId: string) {
    const text = (replyDrafts[ticketId] || "").trim();
    if (text.length < 2) return;

    setSendingTicketId(ticketId);
    setTicketError(null);
    try {
      await sendPatientTicketMessage(ticketId, text);
      setReplyDrafts((prev) => ({ ...prev, [ticketId]: "" }));
      const full = await fetchMyTicketById(ticketId);
      setTicketDetails((prev) => ({ ...prev, [ticketId]: full }));
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: "OPEN",
                _count: { messages: full.messages?.length ?? 1 },
              }
            : t
        )
      );
    } catch (err) {
      setTicketError(
        err instanceof ApiError ? err.message : "ارسال پیام با خطا مواجه شد."
      );
    } finally {
      setSendingTicketId(null);
    }
  }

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
            مدیریت اطلاعات حساب، نوبت‌های مشاوره و تیکت‌های پشتیبانی شما در
            کلینیک دکتر بابک معتقدی.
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

        {/* My Support Tickets & Threaded Chat */}
        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 lg:col-span-12">
          <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <MessageSquareText className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-foreground">
                  تیکت‌ها و گفتگوی من با کلینیک
                </h2>
                <p className="text-xs text-muted-foreground">
                  روی هر تیکت بزنید تا پاسخ کلینیک را ببینید یا پیام جدید ارسال
                  کنید
                </p>
              </div>
            </div>

            <Link
              href="/support"
              className={cn(
                buttonVariants({ variant: "default", size: "sm" }),
                "h-9 w-fit rounded-xl bg-brand px-4 text-xs font-semibold text-brand-foreground hover:bg-brand-bright"
              )}
            >
              ثبت تیکت جدید
            </Link>
          </div>

          {ticketError ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs font-medium text-destructive"
            >
              {ticketError}
            </div>
          ) : null}

          <div className="mt-5">
            {loadingList ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-brand" />
                <span>در حال دریافت تیکت‌ها...</span>
              </div>
            ) : tickets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-background/60 px-6 py-8 text-center">
                <p className="text-sm font-semibold text-foreground">
                  هنوز تیکتی ثبت نکرده‌اید
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  اگر سوال اختصاصی دارید می‌توانید از صفحه پشتیبانی تیکت ارسال
                  کنید.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {tickets.map((ticket) => {
                  const statusStyle = TICKET_STATUS_STYLES[ticket.status];
                  const isExpanded = expandedTicketId === ticket.id;
                  const detail = ticketDetails[ticket.id];

                  return (
                    <li
                      key={ticket.id}
                      className={cn(
                        "overflow-hidden rounded-2xl border border-border transition-colors",
                        statusStyle.row
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => void handleToggleTicket(ticket.id)}
                        className="flex w-full cursor-pointer flex-col justify-between gap-3 p-4 text-right sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              dir="ltr"
                              className="rounded-lg bg-card px-2.5 py-0.5 font-mono text-xs font-bold text-primary shadow-xs"
                            >
                              {ticket.ticketCode}
                            </span>
                            <span className="text-sm font-bold text-foreground">
                              {ticket.subject}
                            </span>
                          </div>
                          {ticket._count?.messages ? (
                            <p className="mt-1 text-xs text-muted-foreground">
                              {ticket._count.messages} پیام در این گفتگو
                            </p>
                          ) : null}
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                              statusStyle.badge
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "size-2 rounded-full",
                                statusStyle.dot
                              )}
                            />
                            <span>{TICKET_STATUS_LABELS[ticket.status]}</span>
                          </span>
                          <ChevronDown
                            className={cn(
                              "size-4 text-muted-foreground transition-transform duration-200",
                              isExpanded && "rotate-180 text-brand"
                            )}
                          />
                        </div>
                      </button>

                      {isExpanded ? (
                        <div className="border-t border-border/70 bg-card/90 p-4 sm:p-5">
                          {loadingTicketId === ticket.id ? (
                            <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
                              <Loader2 className="size-4 animate-spin text-brand" />
                              <span>در حال بارگذاری گفتگو...</span>
                            </div>
                          ) : (
                            <>
                              <div className="space-y-3">
                                {(detail?.messages ?? []).map((msg) => (
                                  <div
                                    key={msg.id}
                                    className={cn(
                                      "rounded-2xl p-3.5 text-xs leading-7 sm:text-sm",
                                      msg.isFromStaff
                                        ? "border border-brand/25 bg-brand-soft/60 text-foreground"
                                        : "border border-border bg-background/80 text-foreground"
                                    )}
                                  >
                                    <p className="mb-1 text-[11px] font-bold text-brand">
                                      {msg.isFromStaff
                                        ? `پاسخ کلینیک (${msg.sender?.fullName || "پشتیبانی"})`
                                        : "شما"}
                                    </p>
                                    <p className="whitespace-pre-line text-justify">
                                      {msg.message}
                                    </p>
                                  </div>
                                ))}
                              </div>

                              {ticket.status !== "CLOSED" ? (
                                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                                  <input
                                    type="text"
                                    value={replyDrafts[ticket.id] ?? ""}
                                    onChange={(e) =>
                                      setReplyDrafts((prev) => ({
                                        ...prev,
                                        [ticket.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="پیام تکمیلی خود را بنویسید..."
                                    className="h-10 flex-1 rounded-xl border border-border bg-background px-3.5 text-xs text-foreground outline-none focus:border-brand"
                                  />
                                  <button
                                    type="button"
                                    disabled={sendingTicketId === ticket.id}
                                    onClick={() =>
                                      void handleSendFollowUp(ticket.id)
                                    }
                                    className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground transition-colors hover:bg-brand-bright disabled:opacity-50"
                                  >
                                    <span>ارسال پیام</span>
                                    <SendHorizontal className="size-3.5 rotate-180" />
                                  </button>
                                </div>
                              ) : (
                                <p className="mt-4 text-xs text-muted-foreground">
                                  این تیکت بسته شده است. در صورت نیاز می‌توانید
                                  تیکت جدیدی ثبت کنید.
                                </p>
                              )}
                            </>
                          )}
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
