"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarClock,
  Loader2,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  Trash2,
  UserX,
} from "lucide-react";
import { ROLE_LABELS, useAuth } from "@/features/auth";
import { TICKET_STATUS_LABELS } from "@/features/support";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  CONSULTATION_STATUS_LABELS,
  CONSULTATION_TYPE_LABELS,
} from "@/types/api.types";
import {
  fetchTrashItems,
  permanentDeleteTrashItem,
  restoreTrashItem,
  type TrashCategory,
  type TrashOverview,
} from "../services/panel.service";

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}

export function StaffTrashView() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [tab, setTab] = useState<TrashCategory>("consultations");
  const [data, setData] = useState<TrashOverview>({
    tickets: [],
    consultations: [],
    users: [],
    counts: { tickets: 0, consultations: 0, users: 0, total: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmPermanentKey, setConfirmPermanentKey] = useState<string | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const loadTrash = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchTrashItems();
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "خطا در دریافت اطلاعات سطل زباله."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTrash();
  }, [loadTrash]);

  async function handleRestore(category: TrashCategory, id: string) {
    const key = `${category}:${id}`;
    setBusyKey(key);
    setError(null);
    try {
      await restoreTrashItem(category, id);
      await loadTrash();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "خطا در بازگردانی مورد.");
    } finally {
      setBusyKey(null);
    }
  }

  async function handlePermanentDelete(category: TrashCategory, id: string) {
    const key = `${category}:${id}`;
    setBusyKey(key);
    setError(null);
    try {
      await permanentDeleteTrashItem(category, id);
      setConfirmPermanentKey(null);
      await loadTrash();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "خطا در حذف دائم مورد."
      );
    } finally {
      setBusyKey(null);
    }
  }

  const tabs: {
    id: TrashCategory;
    label: string;
    subtitle: string;
    count: number;
    icon: typeof CalendarClock;
  }[] = [
    {
      id: "consultations",
      label: "نوبت‌های ویزیت حذف‌شده",
      subtitle: "قابل بازگردانی به لیست نوبت‌ها",
      count: data.counts.consultations,
      icon: CalendarClock,
    },
    {
      id: "tickets",
      label: "تیکت‌های حذف‌شده",
      subtitle: "قابل بازگردانی با تمام پیام‌ها",
      count: data.counts.tickets,
      icon: MessageSquareText,
    },
    {
      id: "users",
      label: "کاربران مسدود / حذف‌شده",
      subtitle: "رفع مسدودی و فعال‌سازی مجدد",
      count: data.counts.users,
      icon: UserX,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border bg-card p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <Trash2 className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-foreground">
              سطل زباله و بازیابی اطلاعات
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              نوبت‌های حذف‌شده، تیکت‌های حذف‌شده و کاربران مسدود در اینجا نگهداری
              می‌شوند و هر زمان بخواهید می‌توانید آن‌ها را بازگردانی کنید.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadTrash()}
          disabled={loading}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-4 text-xs font-bold text-foreground hover:border-brand/50 hover:text-brand disabled:opacity-50"
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} />
          <span>بروزرسانی</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="grid gap-3 sm:grid-cols-3">
        {tabs.map((item) => {
          const active = tab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setConfirmPermanentKey(null);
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
                    {item.label}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {item.subtitle}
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
                {item.count.toLocaleString("fa-IR")}
              </span>
            </button>
          );
        })}
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </div>
      ) : null}

      {/* List Content */}
      <section className="rounded-3xl border border-border bg-card p-5 shadow-xs sm:p-6">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-brand" />
            <span>در حال دریافت موارد سطل زباله...</span>
          </div>
        ) : tab === "consultations" ? (
          data.consultations.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              هیچ نوبت ویزیت حذف‌شده‌ای در سطل زباله وجود ندارد.
            </p>
          ) : (
            <div className="space-y-3">
              {data.consultations.map((c) => {
                const key = `consultations:${c.id}`;
                const isBusy = busyKey === key;
                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background/60 p-4 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                        <span>
                          نام کاربری :{" "}
                          <strong className="text-sm font-extrabold text-foreground">
                            {c.fullName}
                          </strong>
                        </span>
                        <span>
                          شماره تلفن :{" "}
                          <span dir="ltr" className="font-mono font-bold text-foreground">
                            {c.phone}
                          </span>
                        </span>
                        <span>
                          کد پیگیری :{" "}
                          <span dir="ltr" className="rounded-md bg-card px-2 py-0.5 font-mono font-bold text-primary">
                            {c.trackingCode}
                          </span>
                        </span>
                        <span>
                          نوع ویزیت :{" "}
                          <strong className="text-brand">
                            {CONSULTATION_TYPE_LABELS[c.type]}
                          </strong>
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
                        <span>وضعیت قبلی : {CONSULTATION_STATUS_LABELS[c.status]}</span>
                        <span>زمان حذف : {formatDate(c.deletedAt)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleRestore("consultations", c.id)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="size-3.5" />
                        )}
                        <span>بازگردانی</span>
                      </button>

                      {isSuperAdmin ? (
                        confirmPermanentKey === key ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handlePermanentDelete("consultations", c.id)
                              }
                              className="h-9 cursor-pointer rounded-xl bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                              تایید حذف دائم
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmPermanentKey(null)}
                              className="h-9 cursor-pointer rounded-xl border border-border bg-card px-3 text-xs font-semibold text-muted-foreground"
                            >
                              انصراف
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmPermanentKey(key)}
                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                            <span>حذف دائم</span>
                          </button>
                        )
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : tab === "tickets" ? (
          data.tickets.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              هیچ تیکت حذف‌شده‌ای در سطل زباله وجود ندارد.
            </p>
          ) : (
            <div className="space-y-3">
              {data.tickets.map((t) => {
                const key = `tickets:${t.id}`;
                const isBusy = busyKey === key;
                return (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background/60 p-4 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                        <strong className="text-sm font-extrabold text-foreground">
                          {t.subject}
                        </strong>
                        <span
                          dir="ltr"
                          className="rounded-md bg-card px-2 py-0.5 font-mono font-bold text-primary"
                        >
                          {t.ticketCode}
                        </span>
                        <span className="text-muted-foreground">
                          کاربر :{" "}
                          <strong className="text-foreground">
                            {t.user.fullName || t.user.phone}
                          </strong>
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
                        <span>وضعیت قبلی : {TICKET_STATUS_LABELS[t.status]}</span>
                        <span>
                          تعداد پیام‌ها : {t._count.messages.toLocaleString("fa-IR")}
                        </span>
                        <span>زمان حذف : {formatDate(t.deletedAt)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleRestore("tickets", t.id)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="size-3.5" />
                        )}
                        <span>بازگردانی</span>
                      </button>

                      {isSuperAdmin ? (
                        confirmPermanentKey === key ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handlePermanentDelete("tickets", t.id)
                              }
                              className="h-9 cursor-pointer rounded-xl bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                              تایید حذف دائم
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmPermanentKey(null)}
                              className="h-9 cursor-pointer rounded-xl border border-border bg-card px-3 text-xs font-semibold text-muted-foreground"
                            >
                              انصراف
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmPermanentKey(key)}
                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                            <span>حذف دائم</span>
                          </button>
                        )
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : data.users.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            هیچ کاربر مسدود یا حذف‌شده‌ای وجود ندارد.
          </p>
        ) : (
          <div className="space-y-3">
            {data.users.map((u) => {
              const key = `users:${u.id}`;
              const isBusy = busyKey === key;
              return (
                <div
                  key={u.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-200/80 bg-rose-50/35 p-4 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                      <span>
                        نام کاربری :{" "}
                        <strong className="text-sm font-extrabold text-foreground">
                          {u.fullName || "بدون نام"}
                        </strong>
                      </span>
                      <span>
                        شماره تلفن :{" "}
                        <span dir="ltr" className="font-mono font-bold text-foreground">
                          {u.phone}
                        </span>
                      </span>
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                        {u.deletedAt ? "حذف‌شده" : "مسدودشده"}
                      </span>
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-primary">
                        {ROLE_LABELS[u.role]}
                      </span>
                    </div>
                    <p className="text-muted-foreground">
                      آخرین تغییر : {formatDate(u.deletedAt || u.updatedAt)}
                    </p>
                  </div>

                  {isSuperAdmin ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleRestore("users", u.id)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="size-3.5" />
                        )}
                        <span>رفع مسدودی و بازگردانی</span>
                      </button>

                      {confirmPermanentKey === key ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void handlePermanentDelete("users", u.id)
                            }
                            className="h-9 cursor-pointer rounded-xl bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                          >
                            تایید حذف دائم
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmPermanentKey(null)}
                            className="h-9 cursor-pointer rounded-xl border border-border bg-card px-3 text-xs font-semibold text-muted-foreground"
                          >
                            انصراف
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmPermanentKey(key)}
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <Trash2 className="size-3.5" />
                          <span>حذف دائم</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      بازگردانی کاربر فقط توسط مدیر سیستم مجاز است.
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
