"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Layers,
  Loader2,
  Lock,
  MessageSquarePlus,
  MessageSquareText,
  RefreshCw,
  SendHorizontal,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { RoleGuard, useAuth } from "@/features/auth";
import {
  closeMyTicket,
  fetchMyTicketById,
  fetchMyTickets,
  getTicketMessageText,
  sendPatientTicketMessage,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_STYLES,
  type SupportTicketItem,
} from "@/features/support";
import { ApiError } from "@/lib/api-client";
import {
  emitNotificationsChanged,
  usePanelLiveSync,
} from "@/features/panel/utils/live-sync";
import { markTicketReplySeen } from "@/features/panel/utils/seen-tickets";
import { useUnseenTabAlerts } from "@/features/panel/utils/seen-tab-items";
import { cn } from "@/lib/utils";

type PatientTicketTab = "OPEN" | "ANSWERED" | "CLOSED" | "ALL";

const MAX_OPEN_TICKETS = 3;
const MAX_CONSECUTIVE_PATIENT_MESSAGES = 7;

/**
 * Counts consecutive patient messages sent AFTER the latest staff reply.
 * Resets to 0 automatically as soon as clinic staff replies.
 */
function countConsecutivePatientMessages(
  messages: Array<{ isFromStaff: boolean }>
): number {
  let count = 0;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].isFromStaff) break;
    count += 1;
  }
  return count;
}

function PatientTicketsContent() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [activeTab, setActiveTab] = useState<PatientTicketTab>("ALL");
  const [loading, setLoading] = useState(true);
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const [ticketDetails, setTicketDetails] = useState<
    Record<string, SupportTicketItem>
  >({});
  const [loadingTicketId, setLoadingTicketId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [sendingTicketId, setSendingTicketId] = useState<string | null>(null);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function reloadTickets(silent = false) {
    if (!silent) {
      setLoading(true);
      setFeedback(null);
    }
    try {
      const res = await fetchMyTickets({ limit: 50 });
      setTickets(res.data);
    } catch (err) {
      if (!silent) {
        setFeedback({
          type: "error",
          text:
            err instanceof ApiError
              ? err.message
              : "دریافت لیست تیکت‌ها با خطا مواجه شد.",
        });
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }

  usePanelLiveSync(() => reloadTickets(true), { enabled: Boolean(user) });

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchMyTickets({ limit: 50 })
      .then((res) => {
        if (!cancelled) {
          setTickets(res.data);
          // Default to ANSWERED if user has new replies, else OPEN if any, else ALL
          if (res.data.some((t) => t.status === "ANSWERED")) {
            setActiveTab("ANSWERED");
          } else if (res.data.some((t) => t.status === "OPEN")) {
            setActiveTab("OPEN");
          } else {
            setActiveTab("ALL");
          }
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFeedback({
            type: "error",
            text:
              err instanceof ApiError
                ? err.message
                : "دریافت لیست تیکت‌ها با خطا مواجه شد.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  async function handleToggleTicket(ticketId: string) {
    setFeedback(null);
    if (expandedTicketId === ticketId) {
      setExpandedTicketId(null);
      return;
    }
    setExpandedTicketId(ticketId);
    const matched = tickets.find((t) => t.id === ticketId);
    if (matched && matched.status === "ANSWERED") {
      markTicketReplySeen(matched);
      emitNotificationsChanged();
    }
    setLoadingTicketId(ticketId);
    try {
      const full = await fetchMyTicketById(ticketId);
      setTicketDetails((prev) => ({ ...prev, [ticketId]: full }));
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "دریافت جزئیات گفتگو با خطا مواجه شد.",
      });
    } finally {
      setLoadingTicketId(null);
    }
  }

  async function handleSendFollowUp(ticketId: string) {
    const text = (replyDrafts[ticketId] || "").trim();
    if (text.length < 2) return;

    const currentMessages = ticketDetails[ticketId]?.messages ?? [];
    const consecutiveCount = countConsecutivePatientMessages(currentMessages);
    if (consecutiveCount >= MAX_CONSECUTIVE_PATIENT_MESSAGES) {
      setFeedback({
        type: "error",
        text: "لطفاً صبر کنید تا منشی پاسخ دهد.",
      });
      return;
    }

    setSendingTicketId(ticketId);
    setFeedback(null);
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
      setFeedback({
        type: "success",
        text: "پیام شما ثبت شد و تیکت برای بررسی منشی در بخش «باز» قرار گرفت.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "ارسال پیام با خطا مواجه شد.",
      });
    } finally {
      setSendingTicketId(null);
    }
  }

  async function handleCloseTicket(ticket: SupportTicketItem) {
    // User can ONLY close tickets that have already been answered by clinic staff
    if (ticket.status !== "ANSWERED") return;

    setBusyActionId(ticket.id);
    setFeedback(null);
    try {
      await closeMyTicket(ticket.id);
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticket.id ? { ...t, status: "CLOSED" } : t
        )
      );
      setTicketDetails((prev) =>
        prev[ticket.id]
          ? { ...prev, [ticket.id]: { ...prev[ticket.id], status: "CLOSED" } }
          : prev
      );
      setFeedback({
        type: "success",
        text: "تیکت بسته شد و به بخش «بسته شده» منتقل گردید.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "بستن تیکت با خطا مواجه شد.",
      });
    } finally {
      setBusyActionId(null);
    }
  }

  const openCount = tickets.filter((t) => t.status === "OPEN").length;
  const answeredCount = tickets.filter((t) => t.status === "ANSWERED").length;
  const closedCount = tickets.filter((t) => t.status === "CLOSED").length;
  const hasReachedOpenLimit = openCount >= MAX_OPEN_TICKETS;

  const filteredTickets =
    activeTab === "ALL"
      ? tickets
      : tickets.filter((t) => t.status === activeTab);

  const ticketIdsByTab: Record<string, string[]> = {
    OPEN: tickets.filter((t) => t.status === "OPEN").map((t) => t.id),
    ANSWERED: tickets.filter((t) => t.status === "ANSWERED").map((t) => t.id),
    CLOSED: tickets.filter((t) => t.status === "CLOSED").map((t) => t.id),
  };
  const { hasUnseen: hasUnseenTab, markTabSeen } = useUnseenTabAlerts(
    "dr_moataghedi_seen_tabs_patient_tickets",
    ticketIdsByTab,
    activeTab,
    !loading
  );

  const tabs: Array<{
    id: PatientTicketTab;
    label: string;
    count: number;
    icon: typeof Layers;
    iconClass: string;
    activeClass: string;
    idleHoverClass: string;
  }> = [
    {
      id: "ALL",
      label: "همه تیکت‌ها",
      count: tickets.length,
      icon: Layers,
      iconClass: "text-indigo-600",
      activeClass:
        "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/20",
      idleHoverClass: "hover:border-indigo-300",
    },
    {
      id: "OPEN",
      label: "باز (در انتظار پاسخ)",
      count: openCount,
      icon: Clock,
      iconClass: "text-amber-600",
      activeClass:
        "border-amber-500 bg-amber-500 text-white shadow-md shadow-amber-500/20",
      idleHoverClass: "hover:border-amber-300",
    },
    {
      id: "ANSWERED",
      label: "پاسخ داده شده",
      count: answeredCount,
      icon: CheckCircle2,
      iconClass: "text-emerald-600",
      activeClass:
        "border-emerald-600 bg-emerald-600 text-white shadow-md shadow-emerald-600/20",
      idleHoverClass: "hover:border-emerald-300",
    },
    {
      id: "CLOSED",
      label: "بسته شده",
      count: closedCount,
      icon: Lock,
      iconClass: "text-slate-600",
      activeClass:
        "border-slate-600 bg-slate-600 text-white shadow-md shadow-slate-600/20",
      idleHoverClass: "hover:border-slate-400",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <MessageSquareText className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-foreground sm:text-xl">
              تیکت‌ها و گفتگوی من با کلینیک
            </h1>
            <p className="text-xs text-muted-foreground">
              حداکثر {MAX_OPEN_TICKETS} تیکت باز هم‌زمان و تا{" "}
              {MAX_CONSECUTIVE_PATIENT_MESSAGES} پیام متوالی پیش از پاسخ منشی •
              تیکت‌های پاسخ‌داده‌شده قابل بستن هستند
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void reloadTickets()}
            disabled={loading}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground hover:border-brand/50 hover:text-brand disabled:opacity-50"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            <span>بروزرسانی</span>
          </button>

          {hasReachedOpenLimit ? (
            <span
              title="حداکثر ۳ تیکت باز مجاز است"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-status-pending/35 bg-status-pending-soft px-3.5 text-xs font-bold text-status-pending"
            >
              <AlertCircle className="size-4" />
              <span>سقف ۳ تیکت باز تکمیل است</span>
            </span>
          ) : (
            <Link
              href="/support"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "h-10 rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground hover:bg-brand-bright"
              )}
            >
              <MessageSquarePlus className="size-4" />
              <span>ثبت تیکت جدید ({openCount}/{MAX_OPEN_TICKETS})</span>
            </Link>
          )}
        </div>
      </div>

      {/* Anti-spam open tickets warning banner */}
      {hasReachedOpenLimit ? (
        <div className="flex items-start gap-3 rounded-2xl border border-status-pending/35 bg-status-pending-soft px-4 py-3.5 text-xs leading-6 font-medium text-status-pending">
          <AlertCircle className="mt-0.5 size-4.5 shrink-0" />
          <p>
            شما در حال حاضر {openCount} تیکت باز و در انتظار پاسخ دارید. برای
            جلوگیری از ثبت تیکت‌های تکراری، لطفاً تا زمان پاسخگویی منشی صبر کنید
            یا پیام تکمیلی خود را داخل همان تیکت‌های باز ارسال نمایید.
          </p>
        </div>
      ) : null}

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="دسته‌بندی تیکت‌های من"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          const unseen = hasUnseenTab(tab.id);
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTab(tab.id);
                markTabSeen(tab.id);
              }}
              className={cn(
                "flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3.5 text-right transition-all",
                active
                  ? tab.activeClass
                  : cn(
                      "border-border bg-card text-foreground",
                      tab.idleHoverClass,
                      unseen &&
                        "animate-ticket-alert ring-2 ring-brand/40 shadow-md motion-reduce:animate-none"
                    )
              )}
            >
              <span className="inline-flex items-center gap-2 text-xs font-bold sm:text-sm">
                <Icon
                  aria-hidden="true"
                  className={cn(
                    "size-4 shrink-0",
                    active ? "text-white" : tab.iconClass
                  )}
                />
                <span>{tab.label}</span>
              </span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-extrabold",
                  active
                    ? "bg-white/20 text-white"
                    : "bg-secondary text-primary"
                )}
              >
                {tab.count.toLocaleString("fa-IR")}
              </span>
            </button>
          );
        })}
      </div>

      {feedback ? (
        <div
          role="status"
          className={cn(
            "rounded-2xl border px-4 py-3 text-xs font-semibold",
            feedback.type === "success"
              ? "border-brand/30 bg-brand-soft text-primary"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          )}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Ticket List */}
      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-brand" />
            <span>در حال دریافت تیکت‌ها...</span>
          </div>
        ) : filteredTickets.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            تیکتی در این دسته‌بندی وجود ندارد.
          </p>
        ) : (
          <ul className="space-y-4">
            {filteredTickets.map((ticket) => {
              const statusStyle = TICKET_STATUS_STYLES[ticket.status];
              const isExpanded = expandedTicketId === ticket.id;
              const detail = ticketDetails[ticket.id];
              const messages = detail?.messages ?? [];
              const consecutivePatientCount =
                countConsecutivePatientMessages(messages);
              const isWaitingForStaffReply =
                consecutivePatientCount >= MAX_CONSECUTIVE_PATIENT_MESSAGES;
              const remainingMessages = Math.max(
                0,
                MAX_CONSECUTIVE_PATIENT_MESSAGES - consecutivePatientCount
              );

              const activeRowClass =
                activeTab === "ALL"
                  ? "border-r-4 border-r-indigo-600 border-indigo-200/80 bg-indigo-50/45"
                  : activeTab === "OPEN"
                    ? "border-r-4 border-r-amber-500 border-amber-200/80 bg-amber-50/50"
                    : activeTab === "ANSWERED"
                      ? "border-r-4 border-r-emerald-600 border-emerald-200/80 bg-emerald-50/45"
                      : "border-r-4 border-r-slate-500 border-slate-300/80 bg-slate-100/60";

              return (
                <li
                  key={ticket.id}
                  className={cn(
                    "rounded-2xl border transition-all",
                    activeRowClass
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

                    {/* Only ANSWERED tickets can be closed by the patient */}
                    {ticket.status === "ANSWERED" ? (
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          disabled={busyActionId === ticket.id}
                          onClick={() => void handleCloseTicket(ticket)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand disabled:opacity-50"
                        >
                          <Lock className="size-3.5" />
                          <span>بستن تیکت</span>
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {isExpanded ? (
                    <div className="rounded-b-2xl border-t border-border/70 bg-card p-4 sm:p-5">
                      {loadingTicketId === ticket.id ? (
                        <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
                          <Loader2 className="size-4 animate-spin text-brand" />
                          <span>در حال بارگذاری گفتگو...</span>
                        </div>
                      ) : (
                        <>
                          <div className="space-y-3">
                            {messages.map((msg) => (
                              <div
                                key={msg.id}
                                className={cn(
                                  "flex flex-col",
                                  msg.isFromStaff ? "items-end" : "items-start"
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
                                    {getTicketMessageText(msg) || "—"}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {ticket.status === "CLOSED" ? (
                            <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
                              این تیکت بسته شده است و تاریخچه گفتگوی آن برای
                              مراجعه بعدی شما حفظ می‌شود.
                            </p>
                          ) : (
                            <div className="mt-4 space-y-2 border-t border-border pt-4">
                              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                                <span>
                                  {isWaitingForStaffReply
                                    ? "سقف ارسال پیام متوالی پر شده — منتظر پاسخ منشی بمانید"
                                    : ticket.status === "OPEN"
                                      ? "در انتظار پاسخ منشی (پس از دریافت پاسخ می‌توانید تیکت را ببندید)"
                                      : "پاسخ دریافت شد — در صورت نیاز پیام تکمیلی بفرستید یا تیکت را ببندید"}
                                </span>
                                <span className="font-semibold text-primary">
                                  {remainingMessages} از{" "}
                                  {MAX_CONSECUTIVE_PATIENT_MESSAGES} پیام
                                  باقی‌مانده
                                </span>
                              </div>

                              <div className="flex flex-col gap-2 sm:flex-row">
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
                                <div className="group/send relative shrink-0">
                                  <button
                                    type="button"
                                    disabled={
                                      sendingTicketId === ticket.id ||
                                      isWaitingForStaffReply
                                    }
                                    title={
                                      isWaitingForStaffReply
                                        ? "لطفاً صبر کنید تا منشی پاسخ دهد"
                                        : "ارسال پیام"
                                    }
                                    onClick={() =>
                                      void handleSendFollowUp(ticket.id)
                                    }
                                    className={cn(
                                      "inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl px-5 text-xs font-bold shadow-xs transition-colors sm:w-auto",
                                      isWaitingForStaffReply
                                        ? "cursor-not-allowed bg-muted text-muted-foreground opacity-65"
                                        : "cursor-pointer bg-brand text-brand-foreground hover:bg-brand-bright disabled:opacity-50"
                                    )}
                                  >
                                    <span>ارسال پیام</span>
                                    <SendHorizontal className="size-3.5 rotate-180" />
                                  </button>

                                  {isWaitingForStaffReply ? (
                                    <span
                                      role="tooltip"
                                      className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-border bg-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground opacity-0 shadow-lg transition-opacity duration-150 group-hover/send:opacity-100"
                                    >
                                      لطفاً صبر کنید تا منشی پاسخ دهد
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                            </div>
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
    </div>
  );
}

export function PatientTicketsPage() {
  return (
    <RoleGuard allowedRoles={["USER"]} redirectWrongRole>
      <PatientTicketsContent />
    </RoleGuard>
  );
}
