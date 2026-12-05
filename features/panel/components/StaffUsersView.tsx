"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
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

const DELETE_MODAL_WAIT_SECONDS = 10;
const DELETE_UNDO_SECONDS = 5;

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

  // 10-second forced-read confirmation modal state
  const [deleteCandidate, setDeleteCandidate] = useState<AuthUser | null>(null);
  const [modalCountdown, setModalCountdown] = useState(
    DELETE_MODAL_WAIT_SECONDS
  );

  // 5-second undo ("پشیمانی") state per pending deletion
  const [pendingDelete, setPendingDelete] = useState<{
    user: AuthUser;
    secondsLeft: number;
  } | null>(null);
  const undoTimerRef = useRef<number | null>(null);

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

  // Modal 10-second countdown timer
  useEffect(() => {
    if (!deleteCandidate || modalCountdown <= 0) return;
    const timer = window.setInterval(() => {
      setModalCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [deleteCandidate, modalCountdown]);

  // Clean up undo interval on unmount
  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearInterval(undoTimerRef.current);
        undoTimerRef.current = null;
      }
    };
  }, []);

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

  async function handleToggleBlock(target: AuthUser) {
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
        text: updated.isActive
          ? "مسدودیت کاربر برداشته شد."
          : "کاربر مسدود شد و دیگر نمی‌تواند وارد سیستم شود.",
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

  function openDeleteModal(target: AuthUser) {
    if (!isSuperAdmin) return;
    setDeleteCandidate(target);
    setModalCountdown(DELETE_MODAL_WAIT_SECONDS);
  }

  function cancelDeleteModal() {
    setDeleteCandidate(null);
    setModalCountdown(DELETE_MODAL_WAIT_SECONDS);
  }

  function confirmStartDeleteUndo() {
    if (!deleteCandidate || modalCountdown > 0) return;
    const target = deleteCandidate;
    setDeleteCandidate(null);
    setFeedback(null);

    if (undoTimerRef.current !== null) {
      window.clearInterval(undoTimerRef.current);
      undoTimerRef.current = null;
    }

    let remaining = DELETE_UNDO_SECONDS;
    setPendingDelete({ user: target, secondsLeft: remaining });

    undoTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (undoTimerRef.current !== null) {
          window.clearInterval(undoTimerRef.current);
          undoTimerRef.current = null;
        }
        setPendingDelete(null);
        setBusyId(target.id);
        deleteUserById(target.id)
          .then(() => {
            setUsers((prev) => prev.filter((u) => u.id !== target.id));
            setFeedback({
              type: "success",
              text: `کاربر «${target.fullName || target.phone}» به‌صورت کامل از سیستم حذف شد.`,
            });
          })
          .catch((err) => {
            setFeedback({
              type: "error",
              text:
                err instanceof ApiError ? err.message : "خطا در حذف کاربر.",
            });
          })
          .finally(() => {
            setBusyId(null);
          });
        return;
      }
      setPendingDelete({ user: target, secondsLeft: remaining });
    }, 1000);
  }

  function handleUndoDelete() {
    if (undoTimerRef.current !== null) {
      window.clearInterval(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setPendingDelete(null);
    setFeedback({
      type: "success",
      text: "حذف کاربر لغو شد.",
    });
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
                ? "تعیین نقش دسترسی، مسدودسازی یا حذف حساب کاربران"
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
              const isPendingDelete = pendingDelete?.user.id === u.id;

              return (
                <div
                  key={u.id}
                  className={cn(
                    "flex flex-col justify-between gap-4 rounded-2xl border border-border border-r-4 p-4 transition-all duration-150 sm:flex-row sm:items-center",
                    isPendingDelete
                      ? "border-destructive/40 border-r-destructive bg-destructive/10"
                      : "border-r-brand/40 bg-background/60 hover:border-brand/45 hover:border-r-brand hover:bg-brand-soft/45 hover:shadow-md hover:shadow-primary/8"
                  )}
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
                    <span className="rounded-full bg-brand-soft px-3 py-0.5 text-[11px] font-semibold text-primary">
                      {ROLE_LABELS[u.role]}
                    </span>
                    {!u.isActive ? (
                      <span className="rounded-full bg-destructive/10 px-3 py-0.5 text-[11px] font-bold text-destructive">
                        مسدود شده
                      </span>
                    ) : null}
                  </div>

                  {isSuperAdmin && !isSelf ? (
                    <div className="flex flex-wrap items-center gap-2">
                      {isPendingDelete && pendingDelete ? (
                        <button
                          type="button"
                          onClick={handleUndoDelete}
                          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-brand bg-card px-4 text-xs font-extrabold text-brand shadow-sm transition-colors hover:bg-brand hover:text-brand-foreground"
                        >
                          <RotateCcw className="size-3.5" />
                          <span>
                            پشیمان شدم (
                            {pendingDelete.secondsLeft.toLocaleString("fa-IR")}{" "}
                            ثانیه)
                          </span>
                        </button>
                      ) : (
                        <>
                          <CustomSelect
                            value={u.role}
                            disabled={busyId === u.id || Boolean(pendingDelete)}
                            onChange={(val) =>
                              void handleRoleChange(u.id, val)
                            }
                            options={ROLE_SELECT_OPTIONS}
                            ariaLabel={`تغییر نقش ${u.phone}`}
                            size="sm"
                            className="min-w-36"
                          />

                          <button
                            type="button"
                            disabled={busyId === u.id || Boolean(pendingDelete)}
                            onClick={() => void handleToggleBlock(u)}
                            className={cn(
                              "h-9 cursor-pointer rounded-xl border px-3 text-xs font-semibold transition-colors disabled:opacity-50",
                              u.isActive
                                ? "border-border bg-card text-foreground hover:border-destructive/40 hover:text-destructive"
                                : "border-status-completed/40 bg-status-completed-soft text-status-completed hover:opacity-85"
                            )}
                          >
                            {u.isActive ? "مسدود کردن" : "رفع مسدودیت"}
                          </button>

                          <button
                            type="button"
                            disabled={busyId === u.id || Boolean(pendingDelete)}
                            onClick={() => openDeleteModal(u)}
                            title="حذف کاربر"
                            aria-label={`حذف کاربر ${u.phone}`}
                            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-50"
                          >
                            <Trash2 className="size-4" />
                          </button>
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

      {/* 10-Second Forced-Read Delete Confirmation Modal (No Close X Button) */}
      {deleteCandidate ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-destructive/30 bg-card p-6 shadow-2xl sm:p-7">
            <div className="flex items-start gap-3.5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <AlertTriangle className="size-6" />
              </span>
              <div>
                <h2
                  id="delete-user-modal-title"
                  className="text-lg font-extrabold text-foreground"
                >
                  هشدار حذف کامل کاربر
                </h2>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">
                  {deleteCandidate.fullName || "بدون نام"} •{" "}
                  <span dir="ltr" className="font-mono">
                    {deleteCandidate.phone}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-destructive/25 bg-destructive/8 p-4 text-xs leading-7 text-foreground sm:text-sm">
              اگر این کاربر را حذف کنید، بلافاصله از سیستم خارج می‌شود و{" "}
              <strong className="font-extrabold text-destructive">
                تمام اطلاعات، نوبت‌های مشاوره و تیکت‌های او در سیستم پاک
                می‌شود.
              </strong>{" "}
              (توجه: چون شماره مسدود نشده، کاربر می‌تواند در آینده دوباره از صفر
              وارد شود و ثبت‌نام کند؛ برای جلوگیری همیشگی از ورود، از گزینه
              «مسدود کردن» استفاده کنید.)
            </div>

            {modalCountdown > 0 ? (
              <p className="mt-4 text-center text-xs font-semibold text-muted-foreground">
                لطفاً متن هشدار را مطالعه کنید — دکمه حذف تا{" "}
                <span className="font-extrabold text-destructive">
                  {modalCountdown.toLocaleString("fa-IR")}
                </span>{" "}
                ثانیه دیگر ظاهر می‌شود.
              </p>
            ) : null}

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              {/* Cancel is ALWAYS visible from second 0 */}
              <button
                type="button"
                onClick={cancelDeleteModal}
                className="h-11 cursor-pointer rounded-xl border border-border bg-background px-5 text-xs font-bold text-foreground transition-colors hover:bg-muted sm:text-sm"
              >
                منصرف شدن
              </button>

              {/* Delete button ONLY appears after 10 seconds */}
              {modalCountdown === 0 ? (
                <button
                  type="button"
                  onClick={confirmStartDeleteUndo}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-destructive px-5 text-xs font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 sm:text-sm"
                >
                  <Trash2 className="size-4" />
                  <span>حذف کاربر</span>
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
