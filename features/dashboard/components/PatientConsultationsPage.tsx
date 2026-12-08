"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Hash,
  Layers,
  Loader2,
  Lock,
  MessageSquareText,
  RefreshCw,
  Stethoscope,
  Video,
  XCircle,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { RoleGuard, useAuth } from "@/features/auth";
import {
  cancelMyConsultation,
  getMyConsultations,
  type ConsultationRecord,
} from "@/features/consultations";
import { ApiError } from "@/lib/api-client";
import { markAllNotificationsAsRead } from "@/features/panel/services/panel.service";
import {
  emitNotificationsChanged,
  usePanelLiveSync,
} from "@/features/panel/utils/live-sync";
import { useUnseenTabAlerts } from "@/features/panel/utils/seen-tab-items";
import { cn } from "@/lib/utils";
import {
  CONSULTATION_STATUS_LABELS,
  CONSULTATION_STATUS_STYLES,
  CONSULTATION_TYPE_LABELS,
  NOSE_TYPE_LABELS,
  type ConsultationStatus,
  type ConsultationType,
} from "@/types/api.types";

const STATUS_OPTIONS: ConsultationStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "CLOSED",
];

function formatPersianDate(
  iso?: string | null,
  includeTime = false
): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "long",
      day: "numeric",
      ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

function PatientConsultationsContent() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [typeFilter, setTypeFilter] = useState<ConsultationType | "">("");
  const [statusFilter, setStatusFilter] = useState<ConsultationStatus | "">("");
  const [loading, setLoading] = useState(true);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  async function handleConfirmCancel(id: string) {
    setCancellingId(id);
    setCancelError(null);
    try {
      const updated = await cancelMyConsultation(id);
      setConsultations((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      setConfirmCancelId(null);
      emitNotificationsChanged();
    } catch (err) {
      setCancelError(
        err instanceof ApiError
          ? err.message
          : "لغو نوبت با خطا مواجه شد. لطفاً مجدداً تلاش کنید."
      );
    } finally {
      setCancellingId(null);
    }
  }

  async function reload(silent = false) {
    if (!silent) setLoading(true);
    try {
      const data = await getMyConsultations();
      setConsultations(data);
    } finally {
      if (!silent) setLoading(false);
    }
  }

  usePanelLiveSync(() => reload(true), { enabled: Boolean(user) });

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    // Seeing the consultations page automatically clears unread visit notifications
    markAllNotificationsAsRead()
      .then((res) => {
        if (res.updatedCount > 0) {
          emitNotificationsChanged();
        }
      })
      .catch(() => undefined);

    getMyConsultations()
      .then((items) => {
        if (!cancelled) setConsultations(items);
      })
      .catch(() => {
        if (!cancelled) setConsultations([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) return null;

  const byType = typeFilter
    ? consultations.filter((c) => c.type === typeFilter)
    : consultations;
  const filtered = statusFilter
    ? byType.filter((c) => c.status === statusFilter)
    : byType;

  const inPersonCount = consultations.filter(
    (c) => c.type === "IN_PERSON"
  ).length;
  const onlineCount = consultations.filter((c) => c.type === "ONLINE").length;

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
  for (const st of STATUS_OPTIONS) {
    consultationIdsByTab[st] = byType
      .filter((c) => c.status === st)
      .map((c) => c.id);
  }
  const { hasUnseen: hasUnseenTab, markTabSeen } = useUnseenTabAlerts(
    "dr_moataghedi_seen_tabs_patient_consultations",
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
      count: byType.length,
      icon: Layers,
      iconClass: "text-indigo-600",
      activeClass: "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/20",
      idleHoverClass: "hover:border-indigo-300",
    },
    ...STATUS_OPTIONS.map((st) => ({
      id: st,
      label: CONSULTATION_STATUS_LABELS[st],
      count: byType.filter((c) => c.status === st).length,
      ...STATUS_TAB_THEMES[st],
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar (matches StaffConsultationsView) */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <CalendarClock className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-foreground sm:text-xl">
              نوبت‌های مشاوره من
            </h1>
            <p className="text-xs text-muted-foreground">
              پیگیری وضعیت نوبت‌های ویزیت حضوری و تاریخ حضور در مطب
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/consultation"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright"
          >
            <CalendarCheck2 className="size-4" />
            <span>رزرو نوبت جدید</span>
          </Link>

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

      {/* Consultations List */}
      <section className="rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
        {cancelError ? (
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {cancelError}
          </div>
        ) : null}
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-brand" />
            <span>در حال دریافت نوبت‌ها...</span>
          </div>
        ) : consultations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-background/60 px-6 py-12 text-center">
            <p className="text-sm font-bold text-foreground">
              هنوز درخواست مشاوره‌ای ثبت نکرده‌اید
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              برای دریافت مشاوره تخصصی با دکتر بابک معتقدی اولین نوبت خود را ثبت
              کنید.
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
        ) : filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            نوبتی در این دسته‌بندی یافت نشد.
          </p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {filtered.map((item) => {
              const statusStyle = CONSULTATION_STATUS_STYLES[item.status];
              const dateLabel = formatPersianDate(
                item.scheduledAt || item.preferredDate || item.createdAt,
                false
              );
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
                <li
                  key={item.id}
                  className={cn(
                    "flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-all hover:shadow-md hover:shadow-primary/5",
                    activeRowClass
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

                  {item.status === "COMPLETED" &&
                  (item.scheduledAt || item.queueNumber || item.clinicMessage) ? (
                    <div className="space-y-2 rounded-xl border border-brand/30 bg-brand-soft/60 px-3.5 py-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-extrabold text-primary">
                          <CalendarCheck2 className="size-4 text-brand" />
                          <span>
                            {item.type === "IN_PERSON"
                              ? "زمان حضور در مطب"
                              : "زمان ویزیت آنلاین"}
                          </span>
                        </span>
                        {item.queueNumber !== null &&
                        item.queueNumber !== undefined ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-extrabold text-brand-foreground">
                            <Hash className="size-3" />
                            <span>
                              نوبت شماره{" "}
                              {item.queueNumber.toLocaleString("fa-IR")}
                            </span>
                          </span>
                        ) : null}
                      </div>

                      {item.scheduledAt && dateLabel ? (
                        <p className="text-xs font-bold text-foreground">
                          {dateLabel}
                        </p>
                      ) : null}

                      {item.clinicMessage ? (
                        <p className="flex items-start gap-1.5 text-[11px] leading-6 text-foreground">
                          <MessageSquareText className="mt-1 size-3.5 shrink-0 text-brand" />
                          <span>{item.clinicMessage}</span>
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {item.status === "CANCELLED" ? (
                    <div className="rounded-xl border border-destructive/25 bg-destructive/10 px-3 py-2 text-[11px] font-semibold text-destructive">
                      این نوبت لغو شده است. در صورت نیاز می‌توانید نوبت جدید ثبت
                      کنید.
                    </div>
                  ) : item.status === "CLOSED" ? (
                    <div className="rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-[11px] font-semibold text-slate-700">
                      این نوبت بسته و بایگانی شده است.
                    </div>
                  ) : (
                    <div className="space-y-2 rounded-xl border border-border/60 bg-card/80 p-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-foreground">
                          مرحله فعلی نوبت
                        </span>
                        <span className="font-semibold text-brand">
                          {item.status === "PENDING"
                            ? "مرحله ۲ از ۳: در انتظار تعیین زمان توسط منشی"
                            : item.status === "CONFIRMED"
                              ? "مرحله ۳ از ۳: تایید شده و زمان حضور مشخص است"
                              : "تکمیل‌شده (انجام شده)"}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { label: "ثبت درخواست", done: true },
                          {
                            label: "بررسی منشی",
                            done:
                              item.status === "CONFIRMED" ||
                              item.status === "COMPLETED",
                            active: item.status === "PENDING",
                          },
                          {
                            label:
                              item.status === "COMPLETED"
                                ? "انجام ویزیت"
                                : "تایید نهایی",
                            done: item.status === "COMPLETED",
                            active: item.status === "CONFIRMED",
                          },
                        ].map((step) => (
                          <div key={step.label} className="space-y-1">
                            <div
                              className={cn(
                                "h-1.5 w-full rounded-full transition-colors",
                                step.done
                                  ? "bg-emerald-500"
                                  : step.active
                                    ? "animate-pulse bg-brand"
                                    : "bg-muted"
                              )}
                            />
                            <p
                              className={cn(
                                "truncate text-[10px] font-semibold",
                                step.done
                                  ? "text-emerald-700 dark:text-emerald-300"
                                  : step.active
                                    ? "text-brand"
                                    : "text-muted-foreground"
                              )}
                            >
                              {step.label}
                            </p>
                          </div>
                        ))}
                      </div>

                      {item.status === "PENDING" ? (
                        <div className="border-t border-border/60 pt-2.5">
                          {confirmCancelId === item.id ? (
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/80 px-3 py-2">
                              <span className="text-[11px] font-bold text-rose-800">
                                آیا از لغو این درخواست نوبت مطمئن هستید؟
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={cancellingId === item.id}
                                  onClick={() => void handleConfirmCancel(item.id)}
                                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg bg-rose-600 px-3 text-[11px] font-bold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
                                >
                                  {cancellingId === item.id ? (
                                    <Loader2 className="size-3 animate-spin" />
                                  ) : null}
                                  <span>بله، لغو شود</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={cancellingId === item.id}
                                  onClick={() => setConfirmCancelId(null)}
                                  className="h-7 cursor-pointer rounded-lg border border-border bg-card px-2.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                                >
                                  انصراف
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] text-muted-foreground">
                                تا پیش از بررسی منشی امکان لغو وجود دارد.
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setCancelError(null);
                                  setConfirmCancelId(item.id);
                                }}
                                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-[11px] font-bold text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-100"
                              >
                                <XCircle className="size-3.5" />
                                <span>لغو درخواست نوبت</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ) : null}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                    <span>پرداخت در مطب (۳۰۰,۰۰۰ تومان)</span>
                    {dateLabel ? (
                      <span>
                        {item.scheduledAt && item.status === "COMPLETED"
                          ? "تاریخ تاییدشده: "
                          : "تاریخ ثبت: "}
                        <strong className="font-semibold text-foreground">
                          {item.status !== "COMPLETED"
                            ? formatPersianDate(item.createdAt, false)
                            : dateLabel}
                        </strong>
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export function PatientConsultationsPage() {
  return (
    <RoleGuard allowedRoles={["USER"]} redirectWrongRole>
      <PatientConsultationsContent />
    </RoleGuard>
  );
}
