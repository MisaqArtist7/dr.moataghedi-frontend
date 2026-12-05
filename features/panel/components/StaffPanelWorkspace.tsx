"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { ROLE_LABELS, useAuth } from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  CONSULTATION_STATUS_LABELS,
  CONSULTATION_TYPE_LABELS,
  type AuthUser,
  type ConsultationStatus,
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

const ROLE_OPTIONS: UserRole[] = ["USER", "SECRETARY", "SUPER_ADMIN"];

export function StaffPanelWorkspace({ mode }: StaffPanelWorkspaceProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const isAdmin = mode === "admin";

  const [activeTab, setActiveTab] = useState<"consultations" | "users">(
    "consultations"
  );
  const [consultations, setConsultations] = useState<StaffConsultationItem[]>(
    []
  );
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
      const [consultRes, usersRes] = await Promise.all([
        fetchAllConsultations({
          limit: 50,
          status: statusFilter,
          search: searchQuery,
        }),
        fetchAllUsers({
          limit: 50,
          search: searchQuery,
        }),
      ]);
      setConsultations(consultRes.data);
      setUsers(usersRes.data);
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
    ])
      .then(([consultRes, usersRes]) => {
        if (cancelled) return;
        setConsultations(consultRes.data);
        setUsers(usersRes.data);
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
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-6 sm:py-14 lg:px-8">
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
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ConsultationStatus | "")
              }
              aria-label="فیلتر وضعیت نوبت"
              className="h-10 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground outline-none focus:border-brand"
            >
              <option value="">همه وضعیت‌ها</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {CONSULTATION_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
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
              {consultations.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background/60 p-4 lg:flex-row lg:items-center"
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
                    <select
                      value={item.status}
                      disabled={busyId === item.id}
                      onChange={(e) =>
                        void handleStatusChange(
                          item.id,
                          e.target.value as ConsultationStatus
                        )
                      }
                      aria-label={`تغییر وضعیت نوبت ${item.trackingCode}`}
                      className="h-9 cursor-pointer rounded-xl border border-border bg-card px-3 text-xs font-bold text-foreground outline-none focus:border-brand disabled:opacity-50"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {CONSULTATION_STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>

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
              ))}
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
                      <select
                        value={u.role}
                        disabled={busyId === u.id}
                        onChange={(e) =>
                          void handleRoleChange(u.id, e.target.value as UserRole)
                        }
                        aria-label={`تغییر نقش ${u.phone}`}
                        className="h-9 cursor-pointer rounded-xl border border-border bg-card px-3 text-xs font-bold text-foreground outline-none focus:border-brand disabled:opacity-50"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABELS[r]}
                          </option>
                        ))}
                      </select>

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
