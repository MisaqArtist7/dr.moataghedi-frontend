"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
  Ban,
  Check,
  CreditCard,
  Headset,
  Loader2,
  Mail,
  Pencil,
  Phone,
  RefreshCw,
  Search,
  Shield,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { CustomSelect } from "@/components/ui/custom-select";
import { ROLE_LABELS, useAuth } from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { AuthUser, UserRole } from "@/types/api.types";
import { fetchAllUsers, updateUserById } from "../services/panel.service";
import { usePanelLiveSync } from "../utils/live-sync";

const ROLE_OPTIONS: UserRole[] = ["USER", "SECRETARY", "SUPER_ADMIN"];
const ROLE_SELECT_OPTIONS = ROLE_OPTIONS.map((r) => ({
  value: r,
  label: ROLE_LABELS[r],
}));

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function toPersianDigits(input?: string | null): string {
  if (!input) return "";
  return input.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

function normalizeDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
}

const ROLE_THEMES: Record<
  UserRole,
  {
    row: string;
    badge: string;
    avatar: string;
  }
> = {
  SUPER_ADMIN: {
    row: "border-violet-200/85 border-r-violet-500 bg-violet-50/35 hover:border-violet-300 hover:bg-violet-50/60",
    badge: "border border-violet-200 bg-violet-100 text-violet-700",
    avatar: "bg-violet-100 text-violet-600",
  },
  SECRETARY: {
    row: "border-amber-200/85 border-r-amber-500 bg-amber-50/35 hover:border-amber-300 hover:bg-amber-50/60",
    badge: "border border-amber-200 bg-amber-100 text-amber-800",
    avatar: "bg-amber-100 text-amber-700",
  },
  USER: {
    row: "border-sky-200/85 border-r-sky-500 bg-sky-50/30 hover:border-sky-300 hover:bg-sky-50/55",
    badge: "border border-sky-200 bg-sky-100 text-sky-700",
    avatar: "bg-sky-100 text-sky-600",
  },
};

type UserFilterTab = "ALL" | "SUPER_ADMIN" | "SECRETARY" | "BLOCKED";

interface EditFormState {
  fullName: string;
  phone: string;
  nationalCode: string;
  email: string;
}

export function StaffUsersView() {
  const { user, setUser } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [users, setUsers] = useState<AuthUser[]>([]);
  const [activeFilter, setActiveFilter] = useState<UserFilterTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [editingUser, setEditingUser] = useState<AuthUser | null>(null);
  const [editForm, setEditForm] = useState<EditFormState>({
    fullName: "",
    phone: "",
    nationalCode: "",
    email: "",
  });
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  async function reload(silent = false) {
    if (!silent) {
      setLoading(true);
      setFeedback(null);
    }
    try {
      const res = await fetchAllUsers({ limit: 100, search: searchQuery });
      setUsers(res.data);
    } catch (err) {
      if (!silent) {
        setFeedback({
          type: "error",
          text:
            err instanceof ApiError
              ? err.message
              : "دریافت لیست کاربران با خطا مواجه شد.",
        });
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }

  usePanelLiveSync(() => reload(true));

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

  function openEditModal(target: AuthUser) {
    setEditingUser(target);
    setEditForm({
      fullName: target.fullName ?? "",
      phone: target.phone ?? "",
      nationalCode: target.nationalCode ?? "",
      email: target.email ?? "",
    });
    setEditError(null);
  }

  function closeEditModal() {
    if (savingEdit) return;
    setEditingUser(null);
    setEditError(null);
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingUser || !isSuperAdmin) return;

    const fullName = editForm.fullName.trim();
    const phone = normalizeDigits(editForm.phone.trim()).replace(/[\s-]/g, "");
    const nationalCode = normalizeDigits(editForm.nationalCode.trim());
    const email = editForm.email.trim();

    if (fullName.length < 2) {
      setEditError("نام و نام خانوادگی باید حداقل ۲ حرف باشد.");
      return;
    }
    if (!/^09\d{9}$/.test(phone)) {
      setEditError("شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹).");
      return;
    }
    if (nationalCode && !/^\d{10}$/.test(nationalCode)) {
      setEditError("کد ملی باید دقیقاً ۱۰ رقم باشد یا خالی بماند.");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEditError("فرمت ایمیل واردشده معتبر نیست.");
      return;
    }

    setSavingEdit(true);
    setEditError(null);
    try {
      const updated = await updateUserById(editingUser.id, {
        fullName,
        phone,
        nationalCode: nationalCode || null,
        email: email || null,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === editingUser.id ? { ...u, ...updated } : u))
      );
      if (user?.id === editingUser.id) {
        setUser(updated);
      }
      setEditingUser(null);
      setFeedback({
        type: "success",
        text: `اطلاعات شخصی «${updated.fullName || updated.phone}» با موفقیت بروزرسانی شد.`,
      });
    } catch (err) {
      setEditError(
        err instanceof ApiError
          ? err.message
          : "ذخیره تغییرات با خطا مواجه شد. لطفاً مجدداً تلاش کنید."
      );
    } finally {
      setSavingEdit(false);
    }
  }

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

  const adminCount = users.filter((u) => u.role === "SUPER_ADMIN").length;
  const secretaryCount = users.filter((u) => u.role === "SECRETARY").length;
  const blockedCount = users.filter((u) => !u.isActive).length;

  const filteredUsers = users.filter((u) => {
    if (activeFilter === "SUPER_ADMIN") return u.role === "SUPER_ADMIN";
    if (activeFilter === "SECRETARY") return u.role === "SECRETARY";
    if (activeFilter === "BLOCKED") return !u.isActive;
    return true;
  });

  const filterTabs: Array<{
    id: UserFilterTab;
    label: string;
    count: number;
    icon: typeof Users;
    activeClass: string;
    iconClass: string;
    hoverClass: string;
  }> = [
    {
      id: "ALL",
      label: "همه کاربران",
      count: users.length,
      icon: Users,
      activeClass:
        "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/25",
      iconClass: "text-indigo-600",
      hoverClass: "hover:border-indigo-300 hover:bg-indigo-50/60",
    },
    {
      id: "SUPER_ADMIN",
      label: "فقط ادمین",
      count: adminCount,
      icon: Shield,
      activeClass:
        "border-violet-600 bg-violet-600 text-white shadow-md shadow-violet-600/25",
      iconClass: "text-violet-600",
      hoverClass: "hover:border-violet-300 hover:bg-violet-50/60",
    },
    {
      id: "SECRETARY",
      label: "فقط منشی",
      count: secretaryCount,
      icon: Headset,
      activeClass:
        "border-amber-500 bg-amber-500 text-white shadow-md shadow-amber-500/25",
      iconClass: "text-amber-600",
      hoverClass: "hover:border-amber-300 hover:bg-amber-50/60",
    },
    {
      id: "BLOCKED",
      label: "فقط مسدودی‌ها",
      count: blockedCount,
      icon: Ban,
      activeClass:
        "border-rose-600 bg-rose-600 text-white shadow-md shadow-rose-600/25",
      iconClass: "text-rose-600",
      hoverClass: "hover:border-rose-300 hover:bg-rose-50/60",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <Users className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-foreground sm:text-xl">
              {isSuperAdmin ? "مدیریت کاربران و نقش‌ها" : "لیست کاربران کلینیک"}
            </h1>
            <p className="text-xs text-muted-foreground">
              {isSuperAdmin
                ? "ویرایش اطلاعات شخصی، تعیین نقش دسترسی و مدیریت وضعیت حساب کاربران"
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
              placeholder="جستجو نام، موبایل، کد ملی..."
              className="h-10 w-60 rounded-xl border border-border bg-background pl-3 pr-9 text-xs text-foreground outline-none focus:border-indigo-400"
            />
          </div>

          <button
            type="button"
            onClick={() => void reload()}
            disabled={loading}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 disabled:opacity-50"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            <span>بروزرسانی</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {filterTabs.map((tab) => {
          const active = activeFilter === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all duration-150",
                active
                  ? tab.activeClass
                  : cn("border-border bg-card text-foreground", tab.hoverClass)
              )}
            >
              <Icon
                className={cn("size-4 shrink-0", active ? "text-white" : tab.iconClass)}
              />
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-extrabold tabular-nums",
                  active
                    ? "bg-white/20 text-white"
                    : "bg-secondary text-foreground/80"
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
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          )}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-indigo-600" />
            <span>در حال دریافت کاربران...</span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            {activeFilter === "BLOCKED"
              ? "هیچ کاربر مسدودی وجود ندارد."
              : "در این دسته‌بندی کاربری یافت نشد."}
          </p>
        ) : (
          <div className="space-y-3">
            {filteredUsers.map((u) => {
              const isSelf = user?.id === u.id;
              const theme = ROLE_THEMES[u.role];
              const rowClass = !u.isActive
                ? "border-rose-200 border-r-rose-500 bg-rose-50/40 hover:border-rose-300"
                : theme.row;

              return (
                <div
                  key={u.id}
                  className={cn(
                    "flex flex-col justify-between gap-4 rounded-2xl border border-r-4 p-4 transition-all duration-150 hover:shadow-md hover:shadow-primary/6 lg:flex-row lg:items-center",
                    rowClass
                  )}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl",
                        !u.isActive ? "bg-rose-100 text-rose-600" : theme.avatar
                      )}
                    >
                      {u.role === "SUPER_ADMIN" ? (
                        <Shield className="size-4.5" />
                      ) : (
                        <UserRound className="size-4.5" />
                      )}
                    </span>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-foreground">
                          {u.fullName || "بدون نام"}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                            theme.badge
                          )}
                        >
                          {ROLE_LABELS[u.role]}
                        </span>
                        {isSelf ? (
                          <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                            حساب شما
                          </span>
                        ) : null}
                        {!u.isActive ? (
                          <span className="rounded-full border border-rose-200 bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                            مسدود شده
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="size-3.5 text-emerald-600" />
                          <span dir="ltr" className="font-semibold tabular-nums text-foreground/85">
                            {toPersianDigits(u.phone)}
                          </span>
                        </span>
                        {u.nationalCode ? (
                          <span className="inline-flex items-center gap-1.5">
                            <CreditCard className="size-3.5 text-amber-600" />
                            <span dir="ltr" className="tabular-nums">
                              {toPersianDigits(u.nationalCode)}
                            </span>
                          </span>
                        ) : null}
                        {u.email ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Mail className="size-3.5 text-sky-600" />
                            <span dir="ltr" className="font-mono text-[11px]">
                              {u.email}
                            </span>
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {isSuperAdmin ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => openEditModal(u)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/85 px-3 text-xs font-bold text-indigo-700 transition-colors hover:border-indigo-300 hover:bg-indigo-100 disabled:opacity-50"
                      >
                        <Pencil className="size-3.5" />
                        <span>ویرایش اطلاعات</span>
                      </button>

                      {!isSelf ? (
                        <>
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
                            onClick={() => void handleToggleBlock(u)}
                            className={cn(
                              "h-9 cursor-pointer rounded-xl border px-3 text-xs font-bold transition-colors disabled:opacity-50",
                              u.isActive
                                ? "border-rose-200 bg-rose-50/80 text-rose-700 hover:border-rose-300 hover:bg-rose-100"
                                : "border-emerald-200 bg-emerald-50/85 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100"
                            )}
                          >
                            {u.isActive ? "مسدود کردن" : "رفع مسدودیت"}
                          </button>
                        </>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Personal Info Modal */}
      {editingUser && typeof document !== "undefined"
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="edit-user-modal-title"
              className="fixed inset-0 z-50 flex items-center justify-center bg-primary/35 p-4 backdrop-blur-xs"
              onClick={closeEditModal}
            >
              <div
                className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                      <Pencil className="size-5" />
                    </span>
                    <div>
                      <h2
                        id="edit-user-modal-title"
                        className="text-base font-extrabold text-foreground"
                      >
                        ویرایش اطلاعات شخصی کاربر
                      </h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {editingUser.fullName || "بدون نام"} •{" "}
                        <span dir="ltr" className="tabular-nums">
                          {toPersianDigits(editingUser.phone)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={closeEditModal}
                    disabled={savingEdit}
                    aria-label="بستن"
                    className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-all duration-200 hover:rotate-90 hover:rounded-full hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                  >
                    <X className="size-4.5" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => void handleSaveEdit(e)}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <label
                      htmlFor="edit-user-fullname"
                      className="flex items-center gap-1.5 text-xs font-bold text-foreground"
                    >
                      <UserRound className="size-3.5 text-indigo-600" />
                      <span>نام و نام خانوادگی *</span>
                    </label>
                    <input
                      id="edit-user-fullname"
                      type="text"
                      value={editForm.fullName}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          fullName: e.target.value,
                        }))
                      }
                      disabled={savingEdit}
                      placeholder="مثلاً: میثاق باباخانی"
                      className="h-10 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus:border-indigo-400 focus:bg-card"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="edit-user-phone"
                        className="flex items-center gap-1.5 text-xs font-bold text-foreground"
                      >
                        <Phone className="size-3.5 text-emerald-600" />
                        <span>شماره موبایل *</span>
                      </label>
                      <input
                        id="edit-user-phone"
                        type="tel"
                        inputMode="numeric"
                        dir="ltr"
                        maxLength={11}
                        value={editForm.phone}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        disabled={savingEdit}
                        placeholder="09123456789"
                        className="h-10 w-full rounded-xl border border-border bg-background px-3.5 text-right font-mono text-sm text-foreground outline-none transition-colors focus:border-emerald-400 focus:bg-card"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="edit-user-nationalcode"
                        className="flex items-center gap-1.5 text-xs font-bold text-foreground"
                      >
                        <CreditCard className="size-3.5 text-amber-600" />
                        <span>کد ملی (۱۰ رقم)</span>
                      </label>
                      <input
                        id="edit-user-nationalcode"
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        maxLength={10}
                        value={editForm.nationalCode}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            nationalCode: e.target.value,
                          }))
                        }
                        disabled={savingEdit}
                        placeholder="0012345678"
                        className="h-10 w-full rounded-xl border border-border bg-background px-3.5 text-right font-mono text-sm text-foreground outline-none transition-colors focus:border-amber-400 focus:bg-card"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="edit-user-email"
                      className="flex items-center gap-1.5 text-xs font-bold text-foreground"
                    >
                      <Mail className="size-3.5 text-sky-600" />
                      <span>ایمیل</span>
                    </label>
                    <input
                      id="edit-user-email"
                      type="email"
                      dir="ltr"
                      value={editForm.email}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      disabled={savingEdit}
                      placeholder="name@example.com"
                      className="h-10 w-full rounded-xl border border-border bg-background px-3.5 text-right font-mono text-sm text-foreground outline-none transition-colors focus:border-sky-400 focus:bg-card"
                    />
                  </div>

                  {editError ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
                    >
                      {editError}
                    </div>
                  ) : null}

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={closeEditModal}
                      disabled={savingEdit}
                      className="h-10 cursor-pointer rounded-xl border border-border bg-background px-4 text-xs font-bold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
                    >
                      انصراف
                    </button>
                    <button
                      type="submit"
                      disabled={savingEdit}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {savingEdit ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Check className="size-4" />
                      )}
                      <span>ذخیره تغییرات</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
