"use client";

import { useEffect, useState } from "react";
import {
  CalendarClock,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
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
} from "@/types/api.types";
import {
  deleteConsultationById,
  fetchAllConsultations,
  updateConsultationById,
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

export function StaffConsultationsView() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [consultations, setConsultations] = useState<StaffConsultationItem[]>(
    []
  );
  const [statusFilter, setStatusFilter] = useState<ConsultationStatus | "">("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function reload() {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetchAllConsultations({
        limit: 100,
        search: searchQuery,
      });
      setConsultations(res.data);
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
    fetchAllConsultations({ limit: 100, search: searchQuery })
      .then((res) => {
        if (!cancelled) {
          setConsultations(res.data);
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
  }, [searchQuery]);

  async function handleStatusChange(id: string, status: ConsultationStatus) {
    setBusyId(id);
    setFeedback(null);
    try {
      const updated = await updateConsultationById(id, { status });
      setConsultations((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
      );
      setFeedback({ type: "success", text: "وضعیت نوبت بروزرسانی شد." });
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

  const tabs: Array<{
    id: ConsultationStatus | "";
    label: string;
    count: number;
    dotClass?: string;
  }> = [
    { id: "", label: "همه نوبت‌ها", count: consultations.length },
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
              تایید، تکمیل یا لغو درخواست‌های مشاوره حضوری و آنلاین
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
        {tabs.map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id || "all"}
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
                {tab.count}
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
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex flex-col justify-between gap-4 rounded-2xl border border-border p-4 lg:flex-row lg:items-center",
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
                      onChange={(val) => void handleStatusChange(item.id, val)}
                      options={STATUS_SELECT_OPTIONS}
                      ariaLabel={`تغییر وضعیت نوبت ${item.trackingCode}`}
                      size="sm"
                      className="min-w-46"
                      triggerClassName={statusStyle.trigger}
                    />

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
    </div>
  );
}
