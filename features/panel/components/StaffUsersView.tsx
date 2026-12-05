"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCw, Search, Trash2, Users } from "lucide-react";
import { CustomSelect } from "@/components/ui/custom-select";
import { ROLE_LABELS, useAuth } from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { AuthUser, UserRole } from "@/types/api.types";
import {
  deleteUserById,
  fetchAllUsers,
  updateUserById,
} from "../services/panel.service";

const ROLE_OPTIONS: UserRole[] = ["USER", "SECRETARY", "SUPER_ADMIN"];
const ROLE_SELECT_OPTIONS = ROLE_OPTIONS.map((r) => ({
  value: r,
  label: ROLE_LABELS[r],
}));

export function StaffUsersView() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [users, setUsers] = useState<AuthUser[]>([]);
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
      const res = await fetchAllUsers({ limit: 100, search: searchQuery });
      setUsers(res.data);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "دریافت لیست کاربران با خطا مواجه شد.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetchAllUsers({ limit: 100, search: searchQuery })
      .then((res) => {
        if (!cancelled) {
          setUsers(res.data);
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
                : "دریافت لیست کاربران با خطا مواجه شد.",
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

  async function handleRoleChange(targetId: string, role: UserRole) {
    if (!isSuperAdmin) return;
    setBusyId(targetId);
    setFeedback(null);
    try {
      const updated = await updateUserById(targetId, { role });
      setUsers((prev) =>
        prev.map((u) => (u.id === targetId ? { ...u, ...updated } : u))
      );
      setFeedback({ type: "success", text: "نقش کاربر تغییر کرد." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در تغییر نقش.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleActive(target: AuthUser) {
    if (!isSuperAdmin) return;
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
        text: updated.isActive ? "کاربر فعال شد." : "کاربر غیرفعال شد.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در تغییر وضعیت.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(targetId: string) {
    if (!isSuperAdmin) return;
    setBusyId(targetId);
    setFeedback(null);
    try {
      await deleteUserById(targetId);
      setUsers((prev) => prev.filter((u) => u.id !== targetId));
      setFeedback({ type: "success", text: "کاربر حذف شد." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در حذف کاربر.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Users className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-foreground sm:text-xl">
              {isSuperAdmin ? "مدیریت کاربران و نقش‌ها" : "لیست کاربران کلینیک"}
            </h1>
            <p className="text-xs text-muted-foreground">
              {isSuperAdmin
                ? "تعیین نقش دسترسی، فعال‌سازی یا غیرفعال‌سازی حساب کاربران"
                : "مشاهده لیست مراجعین ثبت‌نام‌شده"}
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
              placeholder="جستجو نام یا شماره موبایل..."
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

      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-brand" />
            <span>در حال دریافت کاربران...</span>
          </div>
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
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-border border-r-4 border-r-brand/40 bg-background/60 p-4 sm:flex-row sm:items-center"
                >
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

                  {isSuperAdmin && !isSelf ? (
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
                        onClick={() => void handleToggleActive(u)}
                        className="h-9 cursor-pointer rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 disabled:opacity-50"
                      >
                        {u.isActive ? "غیرفعال کردن" : "فعال کردن"}
                      </button>

                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => void handleDelete(u.id)}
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
