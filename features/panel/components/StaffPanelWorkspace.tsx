"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  ChevronDown,
  Loader2,
  LogOut,
  MessageSquareText,
  RefreshCw,
  Search,
  SendHorizontal,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { CustomSelect } from "@/components/ui/custom-select";
import { ROLE_LABELS, useAuth } from "@/features/auth";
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
import {
  CONSULTATION_STATUS_LABELS,
  CONSULTATION_STATUS_STYLES,
  CONSULTATION_TYPE_LABELS,
  type AuthUser,
  type ConsultationStatus,
  type TicketStatus,
  type UserRole,
} from "@/types/api.types";
import {
  deleteConsultationById,
  deleteUserById,
  fetchAllConsultations,
  fetchAllUsers,
  updateConsultationById,
  updateUserById,
  type StaffConsultationItem,
} from "../services/panel.service";

interface StaffPanelWorkspaceProps {
  mode: "secretary" | "admin";
}

const STATUS_OPTIONS: ConsultationStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

const STATUS_FILTER_SELECT_OPTIONS: Array<{
  value: ConsultationStatus | "";
  label: string;
  dotClassName?: string;
}> = [
  { value: "", label: "همه وضعیت‌ها" },
  ...STATUS_OPTIONS.map((st) => ({
    value: st,
    label: CONSULTATION_STATUS_LABELS[st],
    dotClassName: CONSULTATION_STATUS_STYLES[st].dot,
  })),
];

const STATUS_SELECT_OPTIONS = STATUS_OPTIONS.map((st) => ({
  value: st,
  label: CONSULTATION_STATUS_LABELS[st],
  dotClassName: CONSULTATION_STATUS_STYLES[st].dot,
}));

const ROLE_OPTIONS: UserRole[] = ["USER", "SECRETARY", "SUPER_ADMIN"];

const ROLE_SELECT_OPTIONS = ROLE_OPTIONS.map((r) => ({
  value: r,
  label: ROLE_LABELS[r],
}));

const TICKET_STATUS_OPTIONS: TicketStatus[] = ["OPEN", "ANSWERED", "CLOSED"];

const TICKET_STATUS_SELECT_OPTIONS = TICKET_STATUS_OPTIONS.map((st) => ({
  value: st,
  label: TICKET_STATUS_LABELS[st],
  dotClassName: TICKET_STATUS_STYLES[st].dot,
}));

export function StaffPanelWorkspace({ mode }: StaffPanelWorkspaceProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const isAdmin = mode === "admin";

  const [activeTab, setActiveTab] = useState<
    "consultations" | "questions" | "users"
  >("consultations");
  const [consultations, setConsultations] = useState<StaffConsultationItem[]>(
    []
  );
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const [ticketDetails, setTicketDetails] = useState<
    Record<string, SupportTicketItem>
  >({});
  const [loadingTicketId, setLoadingTicketId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [statusFilter, setStatusFilter] = useState<ConsultationStatus | "">("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const [consultRes, usersRes, ticketsRes] = await Promise.all([
        fetchAllConsultations({
          limit: 50,
          status: statusFilter,
          search: searchQuery,
        }),
        fetchAllUsers({
          limit: 50,
          search: searchQuery,
        }),
        fetchAllTickets({
          limit: 50,
          search: searchQuery,
        })
          .then((r) => r.data)
          .catch(() => [] as SupportTicketItem[]),
      ]);
      setConsultations(consultRes.data);
      setUsers(usersRes.data);
      setTickets(ticketsRes);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "دریافت اطلاعات از سرور با خطا مواجه شد.",
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAllConsultations({
        limit: 50,
        status: statusFilter,
        search: searchQuery,
      }),
      fetchAllUsers({
        limit: 50,
        search: searchQuery,
      }),
      fetchAllTickets({
        limit: 50,
        search: searchQuery,
      })
        .then((r) => r.data)
        .catch(() => [] as SupportTicketItem[]),
    ])
      .then(([consultRes, usersRes, ticketsRes]) => {
        if (cancelled) return;
        setConsultations(consultRes.data);
        setUsers(usersRes.data);
        setTickets(ticketsRes);
        setFeedback(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setFeedback({
          type: "error",
          text:
            err instanceof ApiError
              ? err.message
              : "دریافت اطلاعات از سرور با خطا مواجه شد.",
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [statusFilter, searchQuery]);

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
            : "دریافت جزئیات تیکت با خطا مواجه شد.",
      });
    } finally {
      setLoadingTicketId(null);
    }
  }

  async function handleReplyTicket(ticketId: string) {
    const answerText = (replyDrafts[ticketId] || "").trim();
    if (answerText.length < 2) {
      setFeedback({
        type: "error",
        text: "متن پاسخ باید حداقل ۲ کاراکتر باشد.",
      });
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
      setFeedback({
        type: "success",
        text: "پاسخ با موفقیت ثبت شد و برای مراجع ارسال گردید.",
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

  async function handleTicketStatusChange(
    ticketId: string,
    status: TicketStatus
  ) {
    setBusyId(ticketId);
    setFeedback(null);
    try {
      const updated = await updateTicketStatus(ticketId, status);
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, status: updated.status } : t
        )
      );
      setFeedback({
        type: "success",
        text: "وضعیت تیکت بروزرسانی شد.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در تغییر وضعیت تیکت.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusChange(id: string, status: ConsultationStatus) {
    setBusyId(id);
    setFeedback(null);
    try {
      const updated = await updateConsultationById(id, { status });
      setConsultations((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
      );
      setFeedback({ type: "success", text: "وضعیت نوبت با موفقیت بروزرسانی شد." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در بروزرسانی وضعیت.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteConsultation(id: string) {
    if (!isAdmin) return;
    setBusyId(id);
    setFeedback(null);
    try {
      await deleteConsultationById(id);
      setConsultations((prev) => prev.filter((item) => item.id !== id));
      setFeedback({ type: "success", text: "درخواست مشاوره حذف شد." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در حذف درخواست.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleRoleChange(targetId: string, role: UserRole) {
    if (!isAdmin) return;
    setBusyId(targetId);
    setFeedback(null);
    try {
      const updated = await updateUserById(targetId, { role });
      setUsers((prev) =>
        prev.map((u) => (u.id === targetId ? { ...u, ...updated } : u))
      );
      setFeedback({ type: "success", text: "نقش کاربر با موفقیت تغییر کرد." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در تغییر نقش کاربر.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleUserActive(target: AuthUser) {
    if (!isAdmin) return;
    setBusyId(target.id);
    setFeedback(null);
    try {
      const updated = await updateUserById(target.id, {
        isActive: !target.isActive,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? { ...u, ...updated } : u))
      );
      setFeedback({
        type: "success",
        text: updated.isActive ? "حساب کاربر فعال شد." : "حساب کاربر غیرفعال شد.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در تغییر وضعیت کاربر.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteUser(targetId: string) {
    if (!isAdmin) return;
    setBusyId(targetId);
    setFeedback(null);
    try {
      await deleteUserById(targetId);
      setUsers((prev) => prev.filter((u) => u.id !== targetId));
      setFeedback({ type: "success", text: "کاربر با موفقیت حذف شد." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در حذف کاربر.",
      });
    } finally {
      setBusyId(null);
    }
  }

  const pendingCount = consultations.filter((c) => c.status === "PENDING").length;

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="size-3.5 text-brand" />
            <span>{isAdmin ? "دسترسی مدیر سیستم" : "دسترسی منشی مطب"}</span>
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-foreground sm:text-3xl">
            {isAdmin ? "پنل مدیریت سیستم (سوپرادمین)" : "پنل مدیریت منشی مطب"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isAdmin
              ? "مدیریت کامل نوبت‌های مشاوره، کاربران، نقش‌های دسترسی و تنظیمات کلینیک."
              : "بررسی و تایید نوبت‌های مشاوره مراجعین و مشاهده لیست کاربران مطب."}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand disabled:opacity-50"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            <span>بروزرسانی</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void logout().then(() => router.replace("/"));
            }}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20"
          >
            <LogOut className="size-4" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">
            کل نوبت‌های مشاوره
          </p>
          <p className="mt-2 text-2xl font-extrabold text-primary">
            {consultations.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">
            در انتظار بررسی منشی
          </p>
          <p className="mt-2 text-2xl font-extrabold text-brand">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">
            کل کاربران ثبت‌شده
          </p>
          <p className="mt-2 text-2xl font-extrabold text-primary">
            {users.length}
          </p>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("consultations")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors sm:text-sm",
              activeTab === "consultations"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:border-brand/50"
            )}
          >
            <CalendarClock className="size-4" />
            <span>نوبت‌های مشاوره</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("questions")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors sm:text-sm",
              activeTab === "questions"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:border-brand/50"
            )}
          >
            <MessageSquareText className="size-4" />
            <span>تیکت‌های مراجعین</span>
            {tickets.filter((t) => t.status === "OPEN").length > 0 ? (
              <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-extrabold text-brand-foreground">
                {tickets.filter((t) => t.status === "OPEN").length}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors sm:text-sm",
              activeTab === "users"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:border-brand/50"
            )}
          >
            <Users className="size-4" />
            <span>{isAdmin ? "کاربران و نقش‌ها" : "لیست کاربران"}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeTab === "consultations" ? (
            <CustomSelect
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              options={STATUS_FILTER_SELECT_OPTIONS}
              ariaLabel="فیلتر وضعیت نوبت"
              size="md"
              className="min-w-44"
            />
          ) : null}

          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو نام، موبایل یا کد..."
              className="h-10 w-56 rounded-xl border border-border bg-card pl-3 pr-9 text-xs text-foreground outline-none focus:border-brand"
            />
          </div>
        </div>
      </div>

      {feedback ? (
        <div
          role="status"
          className={cn(
            "mt-5 rounded-xl border px-4 py-3 text-xs font-semibold",
            feedback.type === "success"
              ? "border-brand/30 bg-brand-soft text-primary"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          )}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Content */}
      <div className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-brand" />
            <span>در حال دریافت اطلاعات...</span>
          </div>
        ) : activeTab === "consultations" ? (
          consultations.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              هیچ درخواست مشاوره‌ای یافت نشد.
            </p>
          ) : (
            <div className="space-y-3">
              {consultations.map((item) => {
                const statusStyle = CONSULTATION_STATUS_STYLES[item.status];
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex flex-col justify-between gap-4 rounded-2xl border border-border p-4 transition-colors lg:flex-row lg:items-center",
                      statusStyle.row
                    )}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          dir="ltr"
                          className="rounded-lg bg-card px-2.5 py-0.5 font-mono text-xs font-bold text-primary shadow-xs"
                        >
                          {item.trackingCode}
                        </span>
                        <span className="text-sm font-bold text-foreground">
                          {item.fullName}
                        </span>
                        <span
                          dir="ltr"
                          className="text-xs font-medium text-muted-foreground"
                        >
                          {item.phone}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {CONSULTATION_TYPE_LABELS[item.type]}
                        {item.city ? ` • ${item.city}` : ""}
                        {item.patientNote ? ` — «${item.patientNote}»` : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <CustomSelect
                        value={item.status}
                        disabled={busyId === item.id}
                        onChange={(val) =>
                          void handleStatusChange(item.id, val)
                        }
                        options={STATUS_SELECT_OPTIONS}
                        ariaLabel={`تغییر وضعیت نوبت ${item.trackingCode}`}
                        size="sm"
                        className="min-w-46"
                        triggerClassName={statusStyle.trigger}
                      />

                      {isAdmin ? (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void handleDeleteConsultation(item.id)}
                          title="حذف نوبت"
                          aria-label={`حذف نوبت ${item.trackingCode}`}
                          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-50"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : activeTab === "questions" ? (
          tickets.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              هنوز تیکتی از طرف مراجعین ثبت نشده است.
            </p>
          ) : (
            <div className="space-y-4">
              {tickets.map((ticket) => {
                const statusStyle = TICKET_STATUS_STYLES[ticket.status];
                const isExpanded = expandedTicketId === ticket.id;
                const detail = ticketDetails[ticket.id];

                return (
                  <div
                    key={ticket.id}
                    className={cn(
                      "overflow-hidden rounded-2xl border border-border",
                      statusStyle.row
                    )}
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
                            <h3 className="text-sm font-bold text-foreground">
                              {ticket.subject}
                            </h3>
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

                      <CustomSelect
                        value={ticket.status}
                        disabled={busyId === ticket.id}
                        onChange={(val) =>
                          void handleTicketStatusChange(ticket.id, val)
                        }
                        options={TICKET_STATUS_SELECT_OPTIONS}
                        ariaLabel={`تغییر وضعیت تیکت ${ticket.ticketCode}`}
                        size="sm"
                        className="min-w-44"
                        triggerClassName={statusStyle.trigger}
                      />
                    </div>

                    {isExpanded ? (
                      <div className="border-t border-border/70 bg-card/90 p-4 sm:p-5">
                        {loadingTicketId === ticket.id ? (
                          <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
                            <Loader2 className="size-4 animate-spin text-brand" />
                            <span>در حال دریافت پیام‌های تیکت...</span>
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
                                      : msg.sender?.fullName ||
                                        ticket.user?.fullName ||
                                        "مراجع"}
                                  </p>
                                  <p className="whitespace-pre-line text-justify">
                                    {getTicketMessageText(msg) || "—"}
                                  </p>
                                </div>
                              ))}
                            </div>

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
                                placeholder="پاسخ خود را برای این تیکت بنویسید..."
                                className="h-10 flex-1 rounded-xl border border-border bg-background px-3.5 text-xs text-foreground outline-none focus:border-brand"
                              />
                              <button
                                type="button"
                                disabled={busyId === ticket.id}
                                onClick={() => void handleReplyTicket(ticket.id)}
                                className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground transition-colors hover:bg-brand-bright disabled:opacity-50"
                              >
                                <span>ارسال پاسخ</span>
                                <SendHorizontal className="size-3.5 rotate-180" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )
        ) : users.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            کاربری یافت نشد.
          </p>
        ) : (
          <div className="space-y-3">
            {users.map((u) => {
              const isSelf = user?.id === u.id;
              return (
                <div
                  key={u.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background/60 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {u.fullName || "بدون نام"}
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono text-xs text-muted-foreground"
                      >
                        {u.phone}
                      </span>
                      <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                        {ROLE_LABELS[u.role]}
                      </span>
                      {!u.isActive ? (
                        <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-[11px] font-semibold text-destructive">
                          غیرفعال
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {isAdmin && !isSelf ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <CustomSelect
                        value={u.role}
                        disabled={busyId === u.id}
                        onChange={(val) => void handleRoleChange(u.id, val)}
                        options={ROLE_SELECT_OPTIONS}
                        ariaLabel={`تغییر نقش ${u.phone}`}
                        size="sm"
                        className="min-w-36"
                      />

                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => void handleToggleUserActive(u)}
                        className="h-9 cursor-pointer rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 disabled:opacity-50"
                      >
                        {u.isActive ? "غیرفعال کردن" : "فعال کردن"}
                      </button>

                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => void handleDeleteUser(u.id)}
                        title="حذف کاربر"
                        aria-label={`حذف کاربر ${u.phone}`}
                        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-50"
                      >
                        <Trash2 className="size-4" />
                      </button>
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
