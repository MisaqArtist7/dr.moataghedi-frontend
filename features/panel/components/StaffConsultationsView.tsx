"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CalendarCheck2,
  CalendarClock,
  Hash,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Search,
  Stethoscope,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { CustomSelect } from "@/components/ui/custom-select";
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

const STATUS_OPTIONS: ConsultationStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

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
      hour: "2-digit",
      minute: "2-digit",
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

  async function reload() {
    setLoading(true);
    setFeedback(null);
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
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "دریافت نوبت‌های مشاوره با خطا مواجه شد.",
      });
    } finally {
      setLoading(false);
    }
  }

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

  function openScheduleModal(item: StaffConsultationItem) {
    setSchedulingItem(item);
    setScheduleDateTime(toDateTimeLocalValue(item.scheduledAt));
    setScheduleQueueNumber(
      item.queueNumber !== null && item.queueNumber !== undefined
        ? String(item.queueNumber)
        : ""
    );
    setScheduleClinicMessage(item.clinicMessage ?? "");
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
      const trimmedQueue = scheduleQueueNumber.trim();
      const trimmedMsg = scheduleClinicMessage.trim();

      const updated = await scheduleConsultationById(schedulingItem.id, {
        scheduledAt: parsedDate.toISOString(),
        ...(trimmedQueue ? { queueNumber: Number(trimmedQueue) } : {}),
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
        text: `زمان ویزیت ثبت شد (نوبت شماره ${updated.queueNumber ?? "-"}) و اعلان برای پنل مشتری ارسال گردید.`,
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

  async function handleStatusChange(id: string, status: ConsultationStatus) {
    setBusyId(id);
    setFeedback(null);
    try {
      const updated = await updateConsultationById(id, { status });
      setConsultations((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
      );
      setFeedback({ type: "success", text: "وضعیت نوبت بروزرسانی شد." });
      fetchConsultationsStats()
        .then(setStats)
        .catch(() => undefined);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در تغییر وضعیت.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!isSuperAdmin) return;
    setBusyId(id);
    setFeedback(null);
    try {
      await deleteConsultationById(id);
      setConsultations((prev) => prev.filter((c) => c.id !== id));
      setFeedback({ type: "success", text: "درخواست مشاوره حذف شد." });
      fetchConsultationsStats()
        .then(setStats)
        .catch(() => undefined);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در حذف درخواست.",
      });
    } finally {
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

  const statusTabs: Array<{
    id: ConsultationStatus | "";
    label: string;
    count: number;
    dotClass?: string;
  }> = [
    { id: "", label: "همه وضعیت‌ها", count: consultations.length },
    ...STATUS_OPTIONS.map((st) => ({
      id: st,
      label: CONSULTATION_STATUS_LABELS[st],
      count: consultations.filter((c) => c.status === st).length,
      dotClass: CONSULTATION_STATUS_STYLES[st].dot,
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
              تفکیک ویزیت حضوری و آنلاین، تعیین تاریخ و شماره نوبت و ارسال اعلان
              به بیمار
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

      {/* Primary Type Tabs: All vs In-Person vs Online */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            id: "" as ConsultationType | "",
            label: "همه نوبت‌ها",
            subtitle: "نمایش مجموع حضوری و آنلاین",
            count: totalAllCount,
            icon: CalendarClock,
          },
          {
            id: "IN_PERSON" as ConsultationType,
            label: "ویزیت حضوری",
            subtitle: "مراجعه‌کنندگان حضوری در مطب",
            count: inPersonCount,
            icon: Stethoscope,
          },
          {
            id: "ONLINE" as ConsultationType,
            label: "ویزیت آنلاین",
            subtitle: "مشاوره‌های غیرحضوری و آنلاین",
            count: onlineCount,
            icon: Video,
          },
        ].map((tab) => {
          const active = typeFilter === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id || "all-types"}
              type="button"
              onClick={() => {
                setTypeFilter(tab.id);
                setStatusFilter("");
              }}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-right transition-all",
                active
                  ? "border-brand bg-brand-soft/60 shadow-sm shadow-brand/10"
                  : "border-border bg-card hover:border-brand/40"
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                    active
                      ? "bg-brand text-brand-foreground"
                      : "bg-secondary text-primary"
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-foreground">
                    {tab.label}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {tab.subtitle}
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-extrabold",
                  active
                    ? "bg-brand text-brand-foreground"
                    : "bg-secondary text-primary"
                )}
              >
                {tab.count.toLocaleString("fa-IR")}
              </span>
            </button>
          );
        })}
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {statusTabs.map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id || "all-status"}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition-all",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-foreground hover:border-brand/50"
              )}
            >
              {tab.dotClass ? (
                <span
                  aria-hidden="true"
                  className={cn("size-2 rounded-full", tab.dotClass)}
                />
              ) : null}
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px]",
                  active
                    ? "bg-primary-foreground/15 text-primary-foreground"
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

              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex flex-col justify-between gap-4 rounded-2xl border border-border p-4 lg:flex-row lg:items-center",
                    statusStyle.row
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

                    {scheduledLabel || item.queueNumber || item.clinicMessage ? (
                      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-brand/25 bg-card/90 px-3 py-2 text-[11px]">
                        {scheduledLabel ? (
                          <span className="inline-flex items-center gap-1 font-bold text-foreground">
                            <CalendarCheck2 className="size-3.5 text-brand" />
                            <span>زمان حضور: {scheduledLabel}</span>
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
                    {item.status === "CANCELLED" ? (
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
                        <span>لغو شده</span>
                      </span>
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
                            {item.scheduledAt
                              ? "ویرایش زمان"
                              : "تعیین زمان و نوبت"}
                          </span>
                        </button>

                        <CustomSelect
                          value={item.status}
                          disabled={busyId === item.id}
                          onChange={(val) =>
                            void handleStatusChange(item.id, val)
                          }
                          options={STATUS_SELECT_OPTIONS}
                          ariaLabel={`تغییر وضعیت نوبت ${item.trackingCode}`}
                          size="sm"
                          className="min-w-44"
                          triggerClassName={statusStyle.trigger}
                        />
                      </>
                    )}

                    {isSuperAdmin ? (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleDelete(item.id)}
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
        )}
      </div>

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
            className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2
                  id="schedule-modal-title"
                  className="text-base font-extrabold text-foreground"
                >
                  تعیین زمان و شماره نوبت (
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
                <label
                  htmlFor="schedule-datetime"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  تاریخ و ساعت{" "}
                  {schedulingItem.type === "IN_PERSON"
                    ? "حضور در مطب"
                    : "ویزیت آنلاین"}{" "}
                  <span className="text-destructive">*</span>
                </label>
                <input
                  id="schedule-datetime"
                  type="datetime-local"
                  required
                  dir="ltr"
                  value={scheduleDateTime}
                  onChange={(e) => setScheduleDateTime(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none focus:border-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="schedule-queue"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  شماره نوبت (اختیاری)
                </label>
                <input
                  id="schedule-queue"
                  type="number"
                  min={1}
                  max={9999}
                  dir="ltr"
                  value={scheduleQueueNumber}
                  onChange={(e) => setScheduleQueueNumber(e.target.value)}
                  placeholder="مثلاً 12 (خالی بگذارید تا خودکار تعیین شود)"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none focus:border-brand"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  اگر این فیلد را خالی بگذارید، سیستم شماره نوبت بعدی همان روز
                  را به‌صورت خودکار ثبت می‌کند.
                </p>
              </div>

              <div>
                <label
                  htmlFor="schedule-message"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  پیام برای مشتری (اختیاری)
                </label>
                <textarea
                  id="schedule-message"
                  rows={3}
                  maxLength={1000}
                  value={scheduleClinicMessage}
                  onChange={(e) => setScheduleClinicMessage(e.target.value)}
                  placeholder={
                    schedulingItem.type === "IN_PERSON"
                      ? "مثلاً: لطفاً ۱۵ دقیقه زودتر در مطب حضور داشته باشید و مدارک قبلی را همراه بیاورید."
                      : "مثلاً: لطفاً در ساعت مقرر آنلاین باشید تا پزشک با شما تماس بگیرد."
                  }
                  className="w-full rounded-xl border border-border bg-background p-3 text-xs leading-6 text-foreground outline-none focus:border-brand"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  در صورت خالی گذاشتن، پیام پیش‌فرض شامل تاریخ، ساعت و شماره
                  نوبت ساخته و به پنل مشتری ارسال می‌شود.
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
