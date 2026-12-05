"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  CalendarClock,
  ChevronDown,
  Loader2,
  Lock,
  MessageSquarePlus,
  MessageSquareText,
  SendHorizontal,
  Sparkles,
  Stethoscope,
  Trash2,
  Video,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { RoleGuard, useAuth } from "@/features/auth";
import {
  getMyConsultations,
  type ConsultationRecord,
} from "@/features/consultations";
import {
  closeMyTicket,
  deleteMyTicket,
  fetchMyTicketById,
  fetchMyTickets,
  getTicketMessageText,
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
  NOSE_TYPE_LABELS,
} from "@/types/api.types";

function formatPersianDate(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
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

  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const [ticketDetails, setTicketDetails] = useState<
    Record<string, SupportTicketItem>
  >({});
  const [loadingTicketId, setLoadingTicketId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [sendingTicketId, setSendingTicketId] = useState<string | null>(null);
  const [busyTicketActionId, setBusyTicketActionId] = useState<string | null>(
    null
  );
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

  async function handleCloseTicket(ticketId: string) {
    setBusyTicketActionId(ticketId);
    setTicketError(null);
    try {
      await closeMyTicket(ticketId);
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, status: "CLOSED" } : t
        )
      );
      setTicketDetails((prev) =>
        prev[ticketId]
          ? { ...prev, [ticketId]: { ...prev[ticketId], status: "CLOSED" } }
          : prev
      );
    } catch (err) {
      setTicketError(
        err instanceof ApiError
          ? err.message
          : "بستن تیکت با خطا مواجه شد."
      );
    } finally {
      setBusyTicketActionId(null);
    }
  }

  async function handleDeleteTicket(ticket: SupportTicketItem) {
    // Only CLOSED tickets may be deleted by the user
    if (ticket.status !== "CLOSED") return;
    setBusyTicketActionId(ticket.id);
    setTicketError(null);
    try {
      await deleteMyTicket(ticket.id);
      setTickets((prev) => prev.filter((t) => t.id !== ticket.id));
      if (expandedTicketId === ticket.id) setExpandedTicketId(null);
    } catch (err) {
      setTicketError(
        err instanceof ApiError
          ? err.message
          : "حذف تیکت با خطا مواجه شد."
      );
    } finally {
      setBusyTicketActionId(null);
    }
  }

  if (!user) return null;

  const activeConsultationsCount = consultations.filter(
    (c) => c.status === "PENDING" || c.status === "CONFIRMED"
  ).length;
  const openTicketsCount = tickets.filter((t) => t.status !== "CLOSED").length;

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
              از این بخش می‌توانید وضعیت نوبت‌های مشاوره خود را پیگیری کنید و
              به‌صورت مستقیم با تیم پزشکی و منشی مطب در ارتباط باشید.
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

        {/* Summary KPI Pills */}
        <div className="relative mt-7 grid grid-cols-3 gap-3 border-t border-primary-foreground/12 pt-5">
          <div className="rounded-2xl bg-primary-foreground/8 px-4 py-3 backdrop-blur-xs">
            <p className="text-[11px] text-primary-foreground/75">
              نوبت‌های فعال
            </p>
            <p className="mt-1 text-xl font-extrabold text-brand-bright sm:text-2xl">
              {activeConsultationsCount}
            </p>
          </div>
          <div className="rounded-2xl bg-primary-foreground/8 px-4 py-3 backdrop-blur-xs">
            <p className="text-[11px] text-primary-foreground/75">
              کل نوبت‌ها
            </p>
            <p className="mt-1 text-xl font-extrabold sm:text-2xl">
              {consultations.length}
            </p>
          </div>
          <div className="rounded-2xl bg-primary-foreground/8 px-4 py-3 backdrop-blur-xs">
            <p className="text-[11px] text-primary-foreground/75">
              تیکت‌های باز
            </p>
            <p className="mt-1 text-xl font-extrabold text-brand-bright sm:text-2xl">
              {openTicketsCount}
            </p>
          </div>
        </div>
      </section>

      {/* My Consultations Card */}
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
                  item.scheduledAt || item.preferredDate || item.createdAt
                );
                const TypeIcon =
                  item.type === "ONLINE" ? Video : Stethoscope;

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

                    {dateLabel ? (
                      <div className="flex items-center justify-between border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                        <span>
                          {item.scheduledAt ? "زمان تاییدشده:" : "تاریخ ثبت:"}
                        </span>
                        <span className="font-semibold text-foreground">
                          {dateLabel}
                        </span>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* My Support Tickets & Threaded Chat */}
      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5">
        <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <MessageSquareText className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-foreground">
                تیکت‌ها و گفتگوی مستقیم با کلینیک
              </h2>
              <p className="text-xs text-muted-foreground">
                روی هر تیکت بزنید تا تاریخچه گفتگو را ببینید و پیام ارسال کنید
              </p>
            </div>
          </div>

          <Link
            href="/support"
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "h-9 w-fit rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground hover:bg-brand-bright"
            )}
          >
            <MessageSquarePlus className="size-3.5" />
            <span>ثبت تیکت جدید</span>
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
              <p className="text-sm font-bold text-foreground">
                هنوز تیکتی ثبت نکرده‌اید
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                هر سوال اختصاصی دارید از طریق صفحه پشتیبانی بپرسید تا پاسخ آن
                اینجا ثبت شود.
              </p>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {tickets.map((ticket) => {
                const statusStyle = TICKET_STATUS_STYLES[ticket.status];
                const isExpanded = expandedTicketId === ticket.id;
                const detail = ticketDetails[ticket.id];

                return (
                  <li
                    key={ticket.id}
                    className={cn(
                      "overflow-hidden rounded-2xl border border-border transition-all",
                      statusStyle.row
                    )}
                  >
                    <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                      <button
                        type="button"
                        onClick={() => void handleToggleTicket(ticket.id)}
                        className="flex flex-1 cursor-pointer items-center justify-between gap-3 text-right"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              dir="ltr"
                              className="rounded-lg bg-card px-2.5 py-0.5 font-mono text-xs font-bold text-primary shadow-xs"
                            >
                              {ticket.ticketCode}
                            </span>
                            <span className="text-sm font-extrabold text-foreground">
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
                              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold",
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

                      {/* User Ticket Actions: Close when open/answered, Delete ONLY when CLOSED */}
                      <div className="flex shrink-0 items-center gap-2">
                        {ticket.status !== "CLOSED" ? (
                          <button
                            type="button"
                            disabled={busyTicketActionId === ticket.id}
                            onClick={() => void handleCloseTicket(ticket.id)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand disabled:opacity-50"
                          >
                            <Lock className="size-3.5" />
                            <span>بستن تیکت</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busyTicketActionId === ticket.id}
                            onClick={() => void handleDeleteTicket(ticket)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                            <span>حذف تیکت</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {isExpanded ? (
                      <div className="border-t border-border/70 bg-card p-4 sm:p-5">
                        {loadingTicketId === ticket.id ? (
                          <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
                            <Loader2 className="size-4 animate-spin text-brand" />
                            <span>در حال بارگذاری گفتگو...</span>
                          </div>
                        ) : (
                          <>
                            <div className="space-y-3">
                              {(detail?.messages ?? []).map((msg) => {
                                const text = getTicketMessageText(msg);
                                return (
                                  <div
                                    key={msg.id}
                                    className={cn(
                                      "flex flex-col",
                                      msg.isFromStaff
                                        ? "items-end"
                                        : "items-start"
                                    )}
                                  >
                                    <div
                                      className={cn(
                                        "max-w-[90%] rounded-2xl px-4 py-3 text-xs leading-7 sm:max-w-[80%] sm:text-sm",
                                        msg.isFromStaff
                                          ? "rounded-tl-sm border border-brand/30 bg-brand-soft text-foreground"
                                          : "rounded-tr-sm bg-primary text-primary-foreground"
                                      )}
                                    >
                                      <p
                                        className={cn(
                                          "mb-1 text-[11px] font-bold",
                                          msg.isFromStaff
                                            ? "text-brand"
                                            : "text-brand-bright"
                                        )}
                                      >
                                        {msg.isFromStaff
                                          ? `پاسخ کلینیک (${msg.sender?.fullName || "پشتیبانی"})`
                                          : "پیام شما"}
                                      </p>
                                      <p className="whitespace-pre-line text-justify">
                                        {text || "—"}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {ticket.status !== "CLOSED" ? (
                              <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row">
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
                                  className="h-11 flex-1 rounded-xl border border-border bg-background px-4 text-xs text-foreground outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                                />
                                <button
                                  type="button"
                                  disabled={sendingTicketId === ticket.id}
                                  onClick={() =>
                                    void handleSendFollowUp(ticket.id)
                                  }
                                  className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright disabled:opacity-50"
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
  );
}

export function DashboardPage() {
  return (
    <RoleGuard allowedRoles={["USER"]} redirectWrongRole>
      <PatientDashboardContent />
    </RoleGuard>
  );
}
