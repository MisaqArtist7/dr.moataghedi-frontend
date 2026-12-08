"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Archive,
  BadgeCheck,
  CalendarCheck2,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Hash,
  Layers,
  Loader2,
  Lock,
  MessageSquareText,
  RefreshCw,
  Search,
  Stethoscope,
  Trash2,
  Video,
  X,
  XCircle,
} from "lucide-react";
import { CustomSelect } from "@/components/ui/custom-select";
import {
  getDefaultThursdayValue,
  PersianDateTimePicker,
} from "@/components/ui/persian-date-time-picker";
import { useAuth } from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  CONSULTATION_STATUS_LABELS,
  CONSULTATION_STATUS_STYLES,
  CONSULTATION_TYPE_LABELS,
  type ConsultationStatus,
  type ConsultationType,
} from "@/types/api.types";
import {
  deleteConsultationById,
  fetchAllConsultations,
  fetchConsultationsStats,
  scheduleConsultationById,
  updateConsultationById,
  type ConsultationStats,
  type StaffConsultationItem,
} from "../services/panel.service";
import { usePanelLiveSync } from "../utils/live-sync";
import { useUnseenTabAlerts } from "../utils/seen-tab-items";

const STATUS_OPTIONS: ConsultationStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

const STATUS_FILTER_OPTIONS: ConsultationStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "CLOSED",
];

function isVisitEligibleToClose(item: StaffConsultationItem): boolean {
  if (item.status === "CANCELLED") return true;
  if (item.status === "COMPLETED" && item.scheduledAt) {
    const scheduledMs = new Date(item.scheduledAt).getTime();
    if (!Number.isNaN(scheduledMs)) {
      return Date.now() >= scheduledMs + 24 * 60 * 60 * 1000;
    }
  }
  return false;
}

const STATUS_SELECT_OPTIONS = STATUS_OPTIONS.map((st) => ({
  value: st,
  label: CONSULTATION_STATUS_LABELS[st],
  dotClassName: CONSULTATION_STATUS_STYLES[st].dot,
}));

function formatPersianDateTime(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

function toDateTimeLocalValue(iso?: string | null): string {
  const date = iso ? new Date(iso) : new Date(Date.now() + 24 * 60 * 60 * 1000);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function StaffConsultationsView() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [consultations, setConsultations] = useState<StaffConsultationItem[]>(
    []
  );
  const [stats, setStats] = useState<ConsultationStats | null>(null);
  const [typeFilter, setTypeFilter] = useState<ConsultationType | "">("");
  const [statusFilter, setStatusFilter] = useState<ConsultationStatus | "">("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Schedule modal state
  const [schedulingItem, setSchedulingItem] =
    useState<StaffConsultationItem | null>(null);
  const [scheduleDateTime, setScheduleDateTime] = useState("");
  const [scheduleQueueNumber, setScheduleQueueNumber] = useState("");
  const [scheduleClinicMessage, setScheduleClinicMessage] = useState("");
  const [scheduleSendSms, setScheduleSendSms] = useState(true);
  const [submittingSchedule, setSubmittingSchedule] = useState(false);

  // Status Change Confirmation Popup State
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    item: StaffConsultationItem;
    nextStatus: ConsultationStatus;
  } | null>(null);
  const [confirmingStatus, setConfirmingStatus] = useState(false);

  // Delete Confirmation Popup State (only for CLOSED visits)
  const [pendingDeleteItem, setPendingDeleteItem] =
    useState<StaffConsultationItem | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  async function reload(silent = false) {
    if (!silent) {
      setLoading(true);
      setFeedback(null);
    }
    try {
      const [listRes, statsRes] = await Promise.all([
        fetchAllConsultations({
          limit: 100,
          type: typeFilter,
          search: searchQuery,
        }),
        fetchConsultationsStats().catch(() => null),
      ]);
      setConsultations(listRes.data);
      if (statsRes) setStats(statsRes);
    } catch (err) {
      if (!silent) {
        setFeedback({
          type: "error",
          text:
            err instanceof ApiError
              ? err.message
              : "دریافت نوبت‌های مشاوره با خطا مواجه شد.",
        });
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }

  usePanelLiveSync(() => reload(true), {
    enabled: !schedulingItem && !pendingStatusChange && !pendingDeleteItem,
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAllConsultations({
        limit: 100,
        type: typeFilter,
        search: searchQuery,
      }),
      fetchConsultationsStats().catch(() => null),
    ])
      .then(([listRes, statsRes]) => {
        if (!cancelled) {
          setConsultations(listRes.data);
          if (statsRes) setStats(statsRes);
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
                : "دریافت نوبت‌های مشاوره با خطا مواجه شد.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [typeFilter, searchQuery]);

  useEffect(() => {
    if (!schedulingItem) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submittingSchedule) {
        setSchedulingItem(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [schedulingItem, submittingSchedule]);

  function getDefaultClinicMessage(type: ConsultationType): string {
    return type === "IN_PERSON"
      ? "مراجع گرامی، نوبت ویزیت حضوری شما ثبت و تایید شد. لطفاً در تاریخ تعیین‌شده بین ساعت ۱۲ تا ۱ در مطب دکتر بابک معتقدی حضور داشته باشید."
      : "مراجع گرامی، نوبت ویزیت آنلاین شما ثبت و تایید شد. لطفاً در تاریخ تعیین‌شده بین ساعت ۱۲ تا ۱ در دسترس باشید.";
  }

  function openScheduleModal(item: StaffConsultationItem) {
    setSchedulingItem(item);
    setScheduleDateTime(
      item.scheduledAt && item.status === "COMPLETED"
        ? toDateTimeLocalValue(item.scheduledAt)
        : getDefaultThursdayValue()
    );
    setScheduleQueueNumber("");
    setScheduleClinicMessage(
      item.clinicMessage?.trim() || getDefaultClinicMessage(item.type)
    );
    setScheduleSendSms(true);
  }

  async function handleScheduleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!schedulingItem || !scheduleDateTime) return;

    const parsedDate = new Date(scheduleDateTime);
    if (Number.isNaN(parsedDate.getTime())) {
      setFeedback({
        type: "error",
        text: "لطفاً تاریخ و ساعت معتبر وارد کنید.",
      });
      return;
    }

    setSubmittingSchedule(true);
    setFeedback(null);
    try {
      const trimmedMsg = scheduleClinicMessage.trim();

      const updated = await scheduleConsultationById(schedulingItem.id, {
        scheduledAt: parsedDate.toISOString(),
        ...(trimmedMsg ? { clinicMessage: trimmedMsg } : {}),
        sendSms: scheduleSendSms,
      });

      setConsultations((prev) =>
        prev.map((item) =>
          item.id === schedulingItem.id ? { ...item, ...updated } : item
        )
      );
      setSchedulingItem(null);
      setFeedback({
        type: "success",
        text: "تاریخ ویزیت با موفقیت ثبت شد و اعلان برای پنل مشتری ارسال گردید.",
      });
      fetchConsultationsStats()
        .then(setStats)
        .catch(() => undefined);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "خطا در ثبت زمان ویزیت. لطفاً دوباره تلاش کنید.",
      });
    } finally {
      setSubmittingSchedule(false);
    }
  }

  function requestStatusChange(id: string, status: ConsultationStatus) {
    const target = consultations.find((item) => item.id === id);
    if (!target || target.status === status) return;

    if (status === "COMPLETED" && !target.scheduledAt) {
      setFeedback({
        type: "error",
        text: "برای تغییر وضعیت به «انجام شده»، ابتدا باید از طریق دکمه «تعیین تاریخ ویزیت» تاریخ را مشخص کنید.",
      });
      return;
    }

    setFeedback(null);
    setPendingStatusChange({ item: target, nextStatus: status });
  }

  async function confirmStatusChange() {
    if (!pendingStatusChange) return;
    const { item: target, nextStatus: status } = pendingStatusChange;

    setConfirmingStatus(true);
    setBusyId(target.id);
    setFeedback(null);
    try {
      const updated = await updateConsultationById(target.id, { status });
      const cleared =
        status !== "COMPLETED" && status !== "CLOSED"
          ? { scheduledAt: null, queueNumber: null, clinicMessage: null }
          : {};
      setConsultations((prev) =>
        prev.map((item) =>
          item.id === target.id ? { ...item, ...updated, ...cleared } : item
        )
      );
      setPendingStatusChange(null);
      setFeedback({
        type: "success",
        text:
          status === "CLOSED"
            ? "ویزیت با موفقیت بسته شد و اکنون در بخش «بسته شده» قابل حذف است."
            : "وضعیت نوبت بروزرسانی شد.",
      });
      fetchConsultationsStats()
        .then(setStats)
        .catch(() => undefined);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در تغییر وضعیت.",
      });
    } finally {
      setConfirmingStatus(false);
      setBusyId(null);
    }
  }

  async function confirmDeleteVisit() {
    if (!isSuperAdmin || !pendingDeleteItem) return;
    const id = pendingDeleteItem.id;
    setConfirmingDelete(true);
    setBusyId(id);
    setFeedback(null);
    try {
      await deleteConsultationById(id);
      setConsultations((prev) => prev.filter((c) => c.id !== id));
      setPendingDeleteItem(null);
      setFeedback({
        type: "success",
        text: "ویزیت بسته‌شده به سطل زباله منتقل شد.",
      });
      fetchConsultationsStats()
        .then(setStats)
        .catch(() => undefined);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در حذف درخواست.",
      });
    } finally {
      setConfirmingDelete(false);
      setBusyId(null);
    }
  }

  const filtered = statusFilter
    ? consultations.filter((c) => c.status === statusFilter)
    : consultations;

  const totalAllCount = stats
    ? stats.inPerson.total + stats.online.total
    : consultations.length;
  const inPersonCount = stats
    ? stats.inPerson.total
    : consultations.filter((c) => c.type === "IN_PERSON").length;
  const onlineCount = stats
    ? stats.online.total
    : consultations.filter((c) => c.type === "ONLINE").length;

  const STATUS_TAB_THEMES: Record<
    ConsultationStatus,
    { icon: typeof Layers; iconClass: string; activeClass: string; idleHoverClass: string }
  > = {
    PENDING: {
      icon: Clock,
      iconClass: "text-amber-600",
      activeClass: "border-amber-500 bg-amber-500 text-white shadow-md shadow-amber-500/20",
      idleHoverClass: "hover:border-amber-300",
    },
    CONFIRMED: {
      icon: BadgeCheck,
      iconClass: "text-brand",
      activeClass: "border-brand bg-brand text-brand-foreground shadow-md shadow-brand/20",
      idleHoverClass: "hover:border-brand/50",
    },
    COMPLETED: {
      icon: CheckCircle2,
      iconClass: "text-emerald-600",
      activeClass: "border-emerald-600 bg-emerald-600 text-white shadow-md shadow-emerald-600/20",
      idleHoverClass: "hover:border-emerald-300",
    },
    CANCELLED: {
      icon: XCircle,
      iconClass: "text-rose-600",
      activeClass: "border-rose-600 bg-rose-600 text-white shadow-md shadow-rose-600/20",
      idleHoverClass: "hover:border-rose-300",
    },
    CLOSED: {
      icon: Lock,
      iconClass: "text-slate-600",
      activeClass: "border-slate-600 bg-slate-600 text-white shadow-md shadow-slate-600/20",
      idleHoverClass: "hover:border-slate-400",
    },
  };

  const consultationIdsByTab: Record<string, string[]> = {};
  for (const st of STATUS_FILTER_OPTIONS) {
    consultationIdsByTab[st] = consultations
      .filter((c) => c.status === st)
      .map((c) => c.id);
  }
  const { hasUnseen: hasUnseenTab, markTabSeen } = useUnseenTabAlerts(
    "dr_moataghedi_seen_tabs_staff_consultations",
    consultationIdsByTab,
    statusFilter,
    !loading
  );

  const statusTabs: Array<{
    id: ConsultationStatus | "";
    label: string;
    count: number;
    icon: typeof Layers;
    iconClass: string;
    activeClass: string;
    idleHoverClass: string;
  }> = [
    {
      id: "",
      label: "همه وضعیت‌ها",
      count: consultations.length,
      icon: Layers,
      iconClass: "text-indigo-600",
      activeClass: "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/20",
      idleHoverClass: "hover:border-indigo-300",
    },
    ...STATUS_FILTER_OPTIONS.map((st) => ({
      id: st,
      label: CONSULTATION_STATUS_LABELS[st],
      count: consultations.filter((c) => c.status === st).length,
      ...STATUS_TAB_THEMES[st],
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <CalendarClock className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-foreground sm:text-xl">
              مدیریت نوبت‌های مشاوره
            </h1>
            <p className="text-xs text-muted-foreground">
              مدیریت نوبت‌های ویزیت حضوری، تعیین تاریخ مراجعه و ارسال اعلان به
              بیمار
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
              placeholder="جستجو نام، موبایل یا کد..."
              className="h-10 w-56 rounded-xl border border-border bg-background pl-3 pr-9 text-xs text-foreground outline-none focus:border-brand"
            />
          </div>

          <button
            type="button"
            onClick={() => void reload()}
            disabled={loading}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground hover:border-brand/50 hover:text-brand disabled:opacity-50"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            <span>بروزرسانی</span>
          </button>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {statusTabs.map((tab) => {
          const active = statusFilter === tab.id;
          const unseen = hasUnseenTab(tab.id);
          const Icon = tab.icon;
          return (
            <button
              key={tab.id || "all-status"}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id);
                markTabSeen(tab.id);
              }}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition-all",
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
              <Icon
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0",
                  active ? "text-white" : tab.iconClass
                )}
              />
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-extrabold",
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

      {/* Consultations List */}
      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-brand" />
            <span>در حال دریافت نوبت‌ها...</span>
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            نوبتی در این دسته‌بندی یافت نشد.
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const statusStyle = CONSULTATION_STATUS_STYLES[item.status];
              const scheduledLabel = formatPersianDateTime(item.scheduledAt);
              const TypeIcon = item.type === "ONLINE" ? Video : Stethoscope;

              const activeRowClass =
                statusFilter === ""
                  ? "border-r-4 border-r-indigo-600 border-indigo-200/80 bg-indigo-50/45"
                  : statusFilter === "PENDING"
                    ? "border-r-4 border-r-amber-500 border-amber-200/80 bg-amber-50/50"
                    : statusFilter === "CONFIRMED"
                      ? "border-r-4 border-r-brand border-brand/30 bg-brand-soft/40"
                      : statusFilter === "COMPLETED"
                        ? "border-r-4 border-r-emerald-600 border-emerald-200/80 bg-emerald-50/45"
                        : statusFilter === "CANCELLED"
                          ? "border-r-4 border-r-rose-600 border-rose-200/80 bg-rose-50/45"
                          : "border-r-4 border-r-slate-500 border-slate-300/80 bg-slate-100/60";

              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex flex-col justify-between gap-4 rounded-2xl border p-4 lg:flex-row lg:items-center",
                    activeRowClass
                  )}
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-medium text-muted-foreground">
                          نام کاربری :
                        </span>
                        <strong className="text-sm font-extrabold text-foreground">
                          {item.fullName}
                        </strong>
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-medium text-muted-foreground">
                          شماره تلفن :
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono font-bold text-foreground"
                        >
                          {item.phone}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-medium text-muted-foreground">
                          کد پیگیری :
                        </span>
                        <span
                          dir="ltr"
                          className="rounded-lg bg-card px-2 py-0.5 font-mono text-xs font-bold text-primary shadow-xs"
                        >
                          {item.trackingCode}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-medium text-muted-foreground">
                          نوع ویزیت :
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-brand-soft px-2 py-0.5 text-[11px] font-bold text-primary">
                          <TypeIcon className="size-3.5 text-brand" />
                          <span>{CONSULTATION_TYPE_LABELS[item.type]}</span>
                        </span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {item.city ? (
                        <span>
                          شهر :{" "}
                          <strong className="font-semibold text-foreground/85">
                            {item.city}
                          </strong>
                        </span>
                      ) : null}
                      <span>
                        توضیحات :{" "}
                        <strong className="font-semibold text-foreground/85">
                          {item.patientNote ? item.patientNote : "ندارد"}
                        </strong>
                      </span>
                    </div>

                    {(item.status === "COMPLETED" ||
                      item.status === "CLOSED") &&
                    (scheduledLabel || item.queueNumber || item.clinicMessage) ? (
                      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-brand/25 bg-card/90 px-3 py-2 text-[11px]">
                        {scheduledLabel ? (
                          <span className="inline-flex items-center gap-1 font-bold text-foreground">
                            <CalendarCheck2 className="size-3.5 text-brand" />
                            <span>تاریخ حضور: {scheduledLabel}</span>
                          </span>
                        ) : null}
                        {item.queueNumber !== null &&
                        item.queueNumber !== undefined ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-0.5 font-extrabold text-brand-foreground">
                            <Hash className="size-3" />
                            <span>
                              نوبت {item.queueNumber.toLocaleString("fa-IR")}
                            </span>
                          </span>
                        ) : null}
                        {item.clinicMessage ? (
                          <span className="inline-flex items-center gap-1 text-muted-foreground">
                            <MessageSquareText className="size-3.5 text-brand" />
                            <span>{item.clinicMessage}</span>
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.status === "CLOSED" ? (
                      <>
                        <span
                          className={cn(
                            "inline-flex h-9 items-center gap-2 rounded-xl border px-3.5 text-xs font-bold",
                            statusStyle.badge
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn("size-2 rounded-full", statusStyle.dot)}
                          />
                          <span>بسته شده</span>
                        </span>

                        {isSuperAdmin ? (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => setPendingDeleteItem(item)}
                            title="حذف و انتقال به سطل زباله"
                            aria-label={`حذف نوبت ${item.trackingCode}`}
                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3 text-xs font-bold text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-50"
                          >
                            <Trash2 className="size-4" />
                            <span>حذف</span>
                          </button>
                        ) : null}
                      </>
                    ) : item.status === "PENDING" ? (
                      <>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() =>
                            requestStatusChange(item.id, "CONFIRMED")
                          }
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <Check className="size-4" />
                          <span>تایید درخواست</span>
                        </button>

                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() =>
                            requestStatusChange(item.id, "CANCELLED")
                          }
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <X className="size-4" />
                          <span>رد و لغو</span>
                        </button>
                      </>
                    ) : item.status === "CANCELLED" ? (
                      <>
                        <CustomSelect
                          value={item.status}
                          disabled={busyId === item.id}
                          onChange={(val) => requestStatusChange(item.id, val)}
                          options={STATUS_SELECT_OPTIONS}
                          ariaLabel={`تغییر وضعیت نوبت ${item.trackingCode}`}
                          size="sm"
                          className="min-w-44"
                          triggerClassName={statusStyle.trigger}
                        />

                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() =>
                            setPendingStatusChange({
                              item,
                              nextStatus: "CLOSED",
                            })
                          }
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3.5 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-200 disabled:opacity-50"
                        >
                          <Archive className="size-3.5" />
                          <span>بستن ویزیت</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => openScheduleModal(item)}
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright disabled:opacity-50"
                        >
                          <CalendarCheck2 className="size-3.5" />
                          <span>
                            {item.scheduledAt && item.status === "COMPLETED"
                              ? "ویرایش تاریخ"
                              : "تعیین تاریخ ویزیت"}
                          </span>
                        </button>

                        <CustomSelect
                          value={item.status}
                          disabled={busyId === item.id}
                          onChange={(val) => requestStatusChange(item.id, val)}
                          options={STATUS_SELECT_OPTIONS}
                          ariaLabel={`تغییر وضعیت نوبت ${item.trackingCode}`}
                          size="sm"
                          className="min-w-44"
                          triggerClassName={statusStyle.trigger}
                        />

                        {isVisitEligibleToClose(item) ? (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() =>
                              setPendingStatusChange({
                                item,
                                nextStatus: "CLOSED",
                              })
                            }
                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3.5 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-200 disabled:opacity-50"
                          >
                            <Archive className="size-3.5" />
                            <span>بستن ویزیت</span>
                          </button>
                        ) : null}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Status Change Confirmation Popup (No close button / No backdrop dismiss) */}
      {pendingStatusChange ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="status-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <h2
              id="status-confirm-title"
              className="text-base font-extrabold text-foreground"
            >
              تایید تغییر وضعیت نوبت
            </h2>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              آیا مطمئن هستید که می‌خواهید وضعیت نوبت{" "}
              <strong className="font-bold text-foreground">
                {pendingStatusChange.item.fullName}
              </strong>{" "}
              (کد پیگیری{" "}
              <span dir="ltr" className="font-mono font-bold text-primary">
                {pendingStatusChange.item.trackingCode}
              </span>
              ) را تغییر دهید؟
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-border bg-background/70 px-4 py-3 text-xs font-bold">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1",
                  CONSULTATION_STATUS_STYLES[pendingStatusChange.item.status]
                    .badge
                )}
              >
                <span
                  className={cn(
                    "size-2 rounded-full",
                    CONSULTATION_STATUS_STYLES[pendingStatusChange.item.status]
                      .dot
                  )}
                />
                <span>
                  {CONSULTATION_STATUS_LABELS[pendingStatusChange.item.status]}
                </span>
              </span>
              <span className="text-muted-foreground">←</span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1",
                  CONSULTATION_STATUS_STYLES[pendingStatusChange.nextStatus]
                    .badge
                )}
              >
                <span
                  className={cn(
                    "size-2 rounded-full",
                    CONSULTATION_STATUS_STYLES[pendingStatusChange.nextStatus]
                      .dot
                  )}
                />
                <span>
                  {CONSULTATION_STATUS_LABELS[pendingStatusChange.nextStatus]}
                </span>
              </span>
            </div>

            {pendingStatusChange.nextStatus === "CLOSED" ? (
              <p className="mt-3 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-[11px] font-semibold text-slate-700">
                توجه: پس از بستن ویزیت، این نوبت به تب «بسته شده» منتقل می‌شود و
                امکان حذف آن فعال خواهد شد.
              </p>
            ) : pendingStatusChange.nextStatus === "CANCELLED" ? (
              <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-700">
                توجه: با تغییر وضعیت به «لغو شده»، تاریخ حضور قبلی پاک می‌شود و
                تا قبل از بستن ویزیت، در صورت نیاز می‌توانید دوباره وضعیت را
                تغییر دهید.
              </p>
            ) : pendingStatusChange.item.status === "COMPLETED" ? (
              <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                توجه: با تغییر وضعیت از «انجام شده»، تاریخ حضور و پیام ثبت‌شده
                برای این نوبت ریست می‌شود.
              </p>
            ) : null}

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-border pt-4">
              <button
                type="button"
                disabled={confirmingStatus}
                onClick={() => setPendingStatusChange(null)}
                className="h-10 cursor-pointer rounded-xl border border-border bg-background px-4 text-xs font-bold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
              >
                منصرف شدم
              </button>
              <button
                type="button"
                disabled={confirmingStatus}
                onClick={() => void confirmStatusChange()}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright disabled:opacity-50"
              >
                {confirmingStatus ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                <span>
                  {pendingStatusChange.nextStatus === "CLOSED"
                    ? "تایید بستن ویزیت"
                    : "تایید تغییر وضعیت"}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Delete Confirmation Popup (No close button / No backdrop dismiss / Only for CLOSED visits) */}
      {pendingDeleteItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <h2
              id="delete-confirm-title"
              className="text-base font-extrabold text-foreground"
            >
              تایید حذف نوبت ویزیت
            </h2>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              آیا مطمئن هستید که می‌خواهید نوبت بسته‌شده{" "}
              <strong className="font-bold text-foreground">
                {pendingDeleteItem.fullName}
              </strong>{" "}
              (کد پیگیری{" "}
              <span dir="ltr" className="font-mono font-bold text-primary">
                {pendingDeleteItem.trackingCode}
              </span>
              ) را حذف کرده و به سطل زباله منتقل کنید؟
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-border pt-4">
              <button
                type="button"
                disabled={confirmingDelete}
                onClick={() => setPendingDeleteItem(null)}
                className="h-10 cursor-pointer rounded-xl border border-border bg-background px-4 text-xs font-bold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
              >
                منصرف شدم
              </button>
              <button
                type="button"
                disabled={confirmingDelete}
                onClick={() => void confirmDeleteVisit()}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-rose-600 px-5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:opacity-50"
              >
                {confirmingDelete ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Trash2 className="size-4" />
                )}
                <span>تایید و انتقال به سطل زباله</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Schedule Visit Modal */}
      {schedulingItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => {
            if (!submittingSchedule) setSchedulingItem(null);
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2
                  id="schedule-modal-title"
                  className="text-base font-extrabold text-foreground"
                >
                  تعیین تاریخ ویزیت (
                  {CONSULTATION_TYPE_LABELS[schedulingItem.type]})
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {schedulingItem.fullName} •{" "}
                  <span dir="ltr" className="font-mono">
                    {schedulingItem.phone}
                  </span>{" "}
                  • کد پیگیری{" "}
                  <span dir="ltr" className="font-mono font-bold text-primary">
                    {schedulingItem.trackingCode}
                  </span>
                </p>
              </div>
              <button
                type="button"
                disabled={submittingSchedule}
                onClick={() => setSchedulingItem(null)}
                aria-label="بستن"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleScheduleSubmit(e)} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  تاریخ حضور در مطب{" "}
                  <span className="text-destructive">*</span>
                </label>
                <PersianDateTimePicker
                  value={scheduleDateTime}
                  onChange={setScheduleDateTime}
                  dateOnly
                />
              </div>

              <div>
                <label
                  htmlFor="schedule-message"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  پیام برای مشتری (نمایش در پنل مراجع و ارسال پیامک)
                </label>
                <textarea
                  id="schedule-message"
                  rows={3}
                  maxLength={1000}
                  value={scheduleClinicMessage}
                  onChange={(e) => setScheduleClinicMessage(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background p-3 text-xs leading-6 text-foreground outline-none focus:border-brand"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  همین متن در پنل مراجع کنار تاریخ نوبت نمایش داده می‌شود و در
                  صورت فعال بودن پیامک، عیناً برای بیمار ارسال می‌گردد.
                </p>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={scheduleSendSms}
                  onChange={(e) => setScheduleSendSms(e.target.checked)}
                  className="size-4 accent-brand"
                />
                <span>ارسال پیامک تایید نوبت به شماره موبایل بیمار</span>
              </label>

              <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
                <button
                  type="button"
                  disabled={submittingSchedule}
                  onClick={() => setSchedulingItem(null)}
                  className="h-10 cursor-pointer rounded-xl border border-border bg-background px-4 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={submittingSchedule || !scheduleDateTime}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-sm hover:bg-brand-bright disabled:opacity-50"
                >
                  {submittingSchedule ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CalendarCheck2 className="size-4" />
                  )}
                  <span>ثبت زمان و ارسال اعلان به مشتری</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
