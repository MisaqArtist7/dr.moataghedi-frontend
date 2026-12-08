"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Layers,
  Loader2,
  Lock,
  MessageSquareText,
  RefreshCw,
  Search,
  SendHorizontal,
  Trash2,
} from "lucide-react";
import {
  fetchAllTickets,
  fetchStaffTicketById,
  getTicketMessageText,
  sendStaffTicketReply,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_STYLES,
  updateTicketStatus,
  type SupportTicketItem,
} from "@/features/support";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { TicketStatus } from "@/types/api.types";
import { softDeleteTicketById } from "../services/panel.service";
import {
  emitNotificationsChanged,
  usePanelLiveSync,
} from "../utils/live-sync";
import { useUnseenTabAlerts } from "../utils/seen-tab-items";

type TicketTab = "OPEN" | "ANSWERED" | "CLOSED" | "ALL";

export function StaffTicketsView() {
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [activeTab, setActiveTab] = useState<TicketTab>("OPEN");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const [ticketDetails, setTicketDetails] = useState<
    Record<string, SupportTicketItem>
  >({});
  const [loadingTicketId, setLoadingTicketId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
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
      const res = await fetchAllTickets({ limit: 100, search: searchQuery });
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

  usePanelLiveSync(() => reloadTickets(true));

  useEffect(() => {
    let cancelled = false;
    fetchAllTickets({ limit: 100, search: searchQuery })
      .then((res) => {
        if (!cancelled) {
          setTickets(res.data);
          setFeedback(null);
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
  }, [searchQuery]);

  async function handleToggleTicket(ticketId: string) {
    if (expandedTicketId === ticketId) {
      setExpandedTicketId(null);
      return;
    }
    setExpandedTicketId(ticketId);
    setLoadingTicketId(ticketId);
    try {
      const full = await fetchStaffTicketById(ticketId);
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

  async function handleReplyTicket(ticketId: string) {
    const answerText = (replyDrafts[ticketId] || "").trim();
    if (answerText.length < 2) {
      setFeedback({ type: "error", text: "متن پاسخ باید حداقل ۲ کاراکتر باشد." });
      return;
    }

    setBusyId(ticketId);
    setFeedback(null);
    try {
      await sendStaffTicketReply(ticketId, answerText);
      const full = await fetchStaffTicketById(ticketId);
      setTicketDetails((prev) => ({ ...prev, [ticketId]: full }));
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: "ANSWERED",
                _count: { messages: full.messages?.length ?? 1 },
              }
            : t
        )
      );
      setReplyDrafts((prev) => ({ ...prev, [ticketId]: "" }));
      emitNotificationsChanged();
      setFeedback({
        type: "success",
        text: "پاسخ ثبت شد و تیکت به بخش «پاسخ داده شده» منتقل گردید.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در ثبت پاسخ.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusChange(ticketId: string, status: TicketStatus) {
    setBusyId(ticketId);
    setFeedback(null);
    try {
      const updated = await updateTicketStatus(ticketId, status);
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, status: updated.status } : t
        )
      );
      setFeedback({ type: "success", text: "وضعیت تیکت بروزرسانی شد." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در تغییر وضعیت.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleMoveToTrash(ticketId: string) {
    setBusyId(ticketId);
    setFeedback(null);
    try {
      await softDeleteTicketById(ticketId);
      setTickets((prev) => prev.filter((t) => t.id !== ticketId));
      emitNotificationsChanged();
      setFeedback({
        type: "success",
        text: "تیکت به سطل زباله منتقل شد و از بخش «سطل زباله» قابل بازگردانی است.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "انتقال تیکت به سطل زباله ناموفق بود.",
      });
    } finally {
      setBusyId(null);
    }
  }

  const openCount = tickets.filter((t) => t.status === "OPEN").length;
  const answeredCount = tickets.filter((t) => t.status === "ANSWERED").length;
  const closedCount = tickets.filter((t) => t.status === "CLOSED").length;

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
    "dr_moataghedi_seen_tabs_staff_tickets",
    ticketIdsByTab,
    activeTab,
    !loading
  );

  const tabs: Array<{
    id: TicketTab;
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
      {/* Header & Search */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <MessageSquareText className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-foreground sm:text-xl">
              مدیریت تیکت‌های مراجعین
            </h1>
            <p className="text-xs text-muted-foreground">
              دسته‌بندی‌شده بر اساس وضعیت پاسخگویی — روی هر تیکت بزنید تا گفتگو
              باز شود
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو کد، موضوع، نام یا موبایل..."
              className="h-10 w-60 rounded-xl border border-border bg-background pl-3 pr-9 text-xs text-foreground outline-none focus:border-brand"
            />
          </div>

          <button
            type="button"
            onClick={() => void reloadTickets()}
            disabled={loading}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground hover:border-brand/50 hover:text-brand disabled:opacity-50"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            <span>بروزرسانی</span>
          </button>
        </div>
      </div>

      {/* Category Tabs: Unanswered / Answered / Closed / All */}
      <div
        role="tablist"
        aria-label="دسته‌بندی وضعیت تیکت‌ها"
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
            در این دسته‌بندی تیکتی وجود ندارد.
          </p>
        ) : (
          <div className="space-y-4">
            {filteredTickets.map((ticket) => {
              const statusStyle = TICKET_STATUS_STYLES[ticket.status];
              const isExpanded = expandedTicketId === ticket.id;
              const detail = ticketDetails[ticket.id];

              const activeRowClass =
                activeTab === "ALL"
                  ? "border-r-4 border-r-indigo-600 border-indigo-200/80 bg-indigo-50/45"
                  : activeTab === "OPEN"
                    ? "border-r-4 border-r-amber-500 border-amber-200/80 bg-amber-50/50"
                    : activeTab === "ANSWERED"
                      ? "border-r-4 border-r-emerald-600 border-emerald-200/80 bg-emerald-50/45"
                      : "border-r-4 border-r-slate-500 border-slate-300/80 bg-slate-100/60";

              return (
                <div
                  key={ticket.id}
                  className={cn("rounded-2xl border", activeRowClass)}
                >
                  <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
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
                          <h2 className="text-sm font-extrabold text-foreground">
                            {ticket.subject}
                          </h2>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {ticket.user?.fullName || "کاربر کلینیک"}
                          {ticket.user?.phone ? ` • ${ticket.user.phone}` : ""}
                          {ticket._count?.messages
                            ? ` • ${ticket._count.messages} پیام`
                            : ""}
                        </p>
                      </div>

                      <ChevronDown
                        className={cn(
                          "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                          isExpanded && "rotate-180 text-brand"
                        )}
                      />
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex h-9 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold",
                          statusStyle.badge
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn("size-2 rounded-full", statusStyle.dot)}
                        />
                        <span>{TICKET_STATUS_LABELS[ticket.status]}</span>
                      </span>

                      {ticket.status === "ANSWERED" ? (
                        <button
                          type="button"
                          disabled={busyId === ticket.id}
                          onClick={() =>
                            void handleStatusChange(ticket.id, "CLOSED")
                          }
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-200 disabled:opacity-50"
                        >
                          <CheckCircle2 className="size-3.5" />
                          <span>بستن تیکت</span>
                        </button>
                      ) : null}

                      {ticket.status === "CLOSED" ? (
                        <button
                          type="button"
                          disabled={busyId === ticket.id}
                          onClick={() => void handleMoveToTrash(ticket.id)}
                          title="انتقال به سطل زباله"
                          aria-label={`انتقال تیکت ${ticket.ticketCode} به سطل زباله`}
                          className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-50"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {isExpanded ? (
                    <div className="rounded-b-2xl border-t border-border/70 bg-card p-4 sm:p-5">
                      {loadingTicketId === ticket.id ? (
                        <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
                          <Loader2 className="size-4 animate-spin text-brand" />
                          <span>در حال دریافت پیام‌ها...</span>
                        </div>
                      ) : (
                        <>
                          <div className="space-y-3">
                            {(detail?.messages ?? []).map((msg) => (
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
                                      : msg.sender?.fullName ||
                                        ticket.user?.fullName ||
                                        "مراجع"}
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
                              این تیکت بسته شده است و امکان ارسال پیام جدید وجود
                              ندارد.
                            </p>
                          ) : (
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
                                placeholder="پاسخ خود را برای این تیکت بنویسید..."
                                className="h-11 flex-1 rounded-xl border border-border bg-background px-4 text-xs text-foreground outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                              />
                              <button
                                type="button"
                                disabled={busyId === ticket.id}
                                onClick={() =>
                                  void handleReplyTicket(ticket.id)
                                }
                                className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright disabled:opacity-50"
                              >
                                <span>ارسال پاسخ</span>
                                <SendHorizontal className="size-3.5 rotate-180" />
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
