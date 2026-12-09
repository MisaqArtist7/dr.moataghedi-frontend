"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  MessageSquareHeart,
  MessageSquareReply,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import {
  createAdminReview,
  deleteAdminReview,
  fetchAdminReviews,
  POST_OP_DURATION_OPTIONS,
  REVIEW_STATUS_LABELS,
  REVIEW_STATUS_STYLES,
  updateAdminReview,
  type AdminReview,
  type ReviewsAdminStats,
  type ReviewStatus,
} from "@/features/reviews";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { emitNotificationsChanged, usePanelLiveSync } from "../utils/live-sync";
import { useUnseenTabAlerts } from "../utils/seen-tab-items";

type StatusFilter = "ALL" | ReviewStatus;

export function StaffReviewsView() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [stats, setStats] = useState<ReviewsAdminStats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    averageRating: 0,
    recommendPercentage: 0,
  });
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminReview | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Staff reply inline state
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");

  // Manual create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [newDuration, setNewDuration] = useState("");
  const [newFeatured, setNewFeatured] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [newReply, setNewReply] = useState("");
  const [creating, setCreating] = useState(false);

  const loadReviews = useCallback(
    async (silent = false) => {
      if (!silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const res = await fetchAdminReviews({
          page: 1,
          limit: 100,
          search: search.trim() || undefined,
        });
        setReviews(res.data.items);
        setStats(res.data.stats);
      } catch (err) {
        if (!silent) {
          setError(
            err instanceof ApiError
              ? err.message
              : "خطا در دریافت لیست نظرات مراجعین."
          );
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [search]
  );

  const reviewIdsByTab = useMemo(() => {
    const map: Record<string, string[]> = {
      PENDING: [],
      APPROVED: [],
      REJECTED: [],
    };
    for (const r of reviews) {
      if (map[r.status]) map[r.status].push(r.id);
    }
    return map;
  }, [reviews]);

  const { hasUnseen, markTabSeen } = useUnseenTabAlerts(
    "dr_moataghedi_seen_admin_reviews_tabs",
    reviewIdsByTab,
    statusFilter,
    !loading
  );

  const visibleReviews = useMemo(
    () =>
      statusFilter === "ALL"
        ? reviews
        : reviews.filter((r) => r.status === statusFilter),
    [reviews, statusFilter]
  );

  usePanelLiveSync(() => loadReviews(true), { enabled: !createOpen && !replyingId });

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadReviews();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadReviews]);

  async function handleStatusChange(id: string, status: ReviewStatus) {
    setBusyId(id);
    setError(null);
    try {
      await updateAdminReview(id, { status });
      await loadReviews(true);
      emitNotificationsChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "خطا در تغییر وضعیت نظر.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleFeatured(review: AdminReview) {
    setBusyId(review.id);
    setError(null);
    try {
      await updateAdminReview(review.id, { isFeatured: !review.isFeatured });
      await loadReviews();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "خطا در تغییر حالت ویژه.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveReply(id: string) {
    setBusyId(id);
    setError(null);
    try {
      await updateAdminReview(id, { staffReply: replyDraft.trim() || null });
      setReplyingId(null);
      setReplyDraft("");
      await loadReviews();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "خطا در ذخیره پاسخ مطب.");
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setBusyId(id);
    setError(null);
    try {
      await deleteAdminReview(id);
      setDeleteTarget(null);
      await loadReviews(true);
      emitNotificationsChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "خطا در حذف نظر.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateManual(e: React.FormEvent) {
    e.preventDefault();
    if (newName.trim().length < 2 || newComment.trim().length < 10) {
      setError("نام (حداقل ۲ کاراکتر) و متن نظر (حداقل ۱۰ کاراکتر) الزامی است.");
      return;
    }
    setCreating(true);
    setError(null);
    try {
      await createAdminReview({
        patientName: newName.trim(),
        rating: newRating,
        comment: newComment.trim(),
        postOpDuration: newDuration.trim() || null,
        isFeatured: newFeatured,
        status: "APPROVED",
        staffReply: newReply.trim() || null,
      });
      setCreateOpen(false);
      setNewName("");
      setNewRating(5);
      setNewDuration("");
      setNewFeatured(true);
      setNewComment("");
      setNewReply("");
      await loadReviews();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "خطا در ثبت نظر جدید.");
    } finally {
      setCreating(false);
    }
  }

  const roundedAvg = Math.round(stats.averageRating);

  const statusTabs: Array<{
    key: StatusFilter;
    label: string;
    count: number;
    icon: typeof Layers;
    activeClass: string;
    iconClass: string;
    hoverClass: string;
    ringClass: string;
  }> = [
    {
      key: "ALL",
      label: "همه نظرات",
      count: stats.total,
      icon: Layers,
      activeClass:
        "border-violet-600 bg-violet-600 text-white shadow-md shadow-violet-600/25",
      iconClass: "text-violet-600",
      hoverClass: "hover:border-violet-300 hover:bg-violet-50/60",
      ringClass: "border-violet-400 ring-2 ring-violet-400/35",
    },
    {
      key: "PENDING",
      label: "در انتظار تایید",
      count: stats.pending,
      icon: Clock,
      activeClass:
        "border-status-pending bg-status-pending text-white shadow-md shadow-status-pending/25",
      iconClass: "text-status-pending",
      hoverClass: "hover:border-status-pending/45 hover:bg-status-pending-soft/50",
      ringClass: "border-status-pending/60 ring-2 ring-status-pending/35",
    },
    {
      key: "APPROVED",
      label: "تایید شده",
      count: stats.approved,
      icon: CheckCircle2,
      activeClass:
        "border-emerald-600 bg-emerald-600 text-white shadow-md shadow-emerald-600/25",
      iconClass: "text-emerald-600",
      hoverClass: "hover:border-emerald-300 hover:bg-emerald-50/60",
      ringClass: "border-emerald-400 ring-2 ring-emerald-400/35",
    },
    {
      key: "REJECTED",
      label: "رد شده",
      count: stats.rejected,
      icon: XCircle,
      activeClass:
        "border-rose-600 bg-rose-600 text-white shadow-md shadow-rose-600/25",
      iconClass: "text-rose-600",
      hoverClass: "hover:border-rose-300 hover:bg-rose-50/60",
      ringClass: "border-rose-400 ring-2 ring-rose-400/35",
    },
  ];

  function getReviewCardClass(status: ReviewStatus): string {
    if (statusFilter === "ALL") {
      return "border-violet-200/85 border-r-4 border-r-violet-500 bg-violet-50/25 hover:border-violet-300";
    }
    if (status === "PENDING") {
      return "border-amber-200/90 border-r-4 border-r-status-pending bg-status-pending-soft/35 hover:border-status-pending/50";
    }
    if (status === "APPROVED") {
      return "border-emerald-200/85 border-r-4 border-r-emerald-500 bg-emerald-50/30 hover:border-emerald-300";
    }
    return "border-rose-200/85 border-r-4 border-r-rose-500 bg-rose-50/30 hover:border-rose-300";
  }

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/35 p-4 shadow-xs">
          <div>
            <p className="text-xs font-bold text-indigo-800">کل نظرات</p>
            <p className="mt-2 text-2xl font-extrabold text-indigo-950">
              {stats.total.toLocaleString("fa-IR")}
            </p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <MessageSquareHeart className="size-5" />
          </span>
        </div>

        <div className="flex items-start justify-between gap-3 rounded-2xl border border-status-pending/30 bg-status-pending-soft/55 p-4 shadow-xs">
          <div>
            <p className="text-xs font-bold text-status-pending">در انتظار تایید</p>
            <p className="mt-2 text-2xl font-extrabold text-amber-950">
              {stats.pending.toLocaleString("fa-IR")}
            </p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-status-pending-soft text-status-pending">
            <Clock className="size-5" />
          </span>
        </div>

        <div className="flex items-start justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 shadow-xs">
          <div>
            <p className="text-xs font-bold text-emerald-800">تایید و منتشرشده</p>
            <p className="mt-2 text-2xl font-extrabold text-emerald-950">
              {stats.approved.toLocaleString("fa-IR")}
            </p>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="size-5" />
          </span>
        </div>

        <div className="flex items-start justify-between gap-3 rounded-2xl border border-violet-200/80 bg-violet-50/35 p-4 shadow-xs">
          <div className="min-w-0">
            <p className="text-xs font-bold text-violet-800">
              میانگین امتیاز نظرات تاییدشده
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xl font-extrabold text-violet-950">
                {stats.averageRating.toLocaleString("fa-IR")}
              </span>
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "size-4",
                      i < roundedAvg
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground/25"
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
            <Star className="size-5 fill-violet-500/20" />
          </span>
        </div>
      </div>

      {/* Search & Actions Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو در نام یا متن نظر..."
            className="h-10 w-full rounded-xl border border-border bg-background pr-9 pl-3 text-xs text-foreground outline-none focus:border-indigo-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadReviews()}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-indigo-300 hover:text-indigo-700"
          >
            <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
            <span>بروزرسانی</span>
          </button>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <Plus className="size-4" />
            <span>افزودن نظر دستی</span>
          </button>
        </div>
      </div>

      {/* Unified Colored Status Tabs with Unseen Float Alert */}
      <div className="flex flex-wrap gap-2.5">
        {statusTabs.map((tab) => {
          const active = statusFilter === tab.key;
          const unseen = hasUnseen(tab.key);
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatusFilter(tab.key);
                if (tab.key !== "ALL") markTabSeen(tab.key);
              }}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all duration-150",
                active
                  ? tab.activeClass
                  : cn(
                      "border-border bg-card text-foreground",
                      tab.hoverClass,
                      unseen &&
                        cn(
                          "animate-ticket-alert shadow-md motion-reduce:animate-none",
                          tab.ringClass
                        )
                    )
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  active ? "text-white" : tab.iconClass
                )}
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

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-border bg-card py-16 text-sm text-muted-foreground">
          <Loader2 className="ml-2 size-5 animate-spin text-indigo-600" />
          <span>در حال بارگذاری نظرات...</span>
        </div>
      ) : visibleReviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center">
          <MessageSquareHeart className="mx-auto size-10 text-muted-foreground/40" />
          <p className="mt-3 text-sm font-bold text-foreground">
            نظری برای نمایش یافت نشد
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            نظرات ثبت‌شده در صفحه اصلی ابتدا با وضعیت «در انتظار تایید» اینجا قرار می‌گیرند و پس از تایید شما در سایت نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleReviews.map((review) => {
            const isBusy = busyId === review.id;
            const isReplying = replyingId === review.id;

            return (
              <div
                key={review.id}
                className={cn(
                  "rounded-2xl border p-5 shadow-xs transition-all duration-150 hover:shadow-md hover:shadow-primary/5",
                  getReviewCardClass(review.status)
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-foreground">
                        {review.patientName}
                      </h3>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                          REVIEW_STATUS_STYLES[review.status]
                        )}
                      >
                        {REVIEW_STATUS_LABELS[review.status]}
                      </span>
                      {review.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                          <Sparkles className="size-3" />
                          <span>برگزیده صفحه اصلی</span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "size-4",
                              i < review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted-foreground/25"
                            )}
                          />
                        ))}
                        <span className="mr-1 font-bold text-foreground">
                          {review.rating.toLocaleString("fa-IR")}/۵
                        </span>
                      </span>
                      {review.postOpDuration && (
                        <span>• {review.postOpDuration}</span>
                      )}
                      <span>
                        •{" "}
                        {new Date(review.createdAt).toLocaleDateString("fa-IR")}
                      </span>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {review.status !== "APPROVED" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(review.id, "APPROVED")}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Check className="size-3.5" />
                        <span>تایید و انتشار</span>
                      </button>
                    )}

                    {review.status !== "REJECTED" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(review.id, "REJECTED")}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <X className="size-3.5" />
                        <span>رد</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleFeatured(review)}
                      className={cn(
                        "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-3 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                        review.isFeatured
                          ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Sparkles className="size-3.5" />
                      <span>{review.isFeatured ? "حذف از برگزیده" : "برگزیده"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setReplyingId(isReplying ? null : review.id);
                        setReplyDraft(review.staffReply ?? "");
                      }}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground hover:border-brand/50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <MessageSquareReply className="size-3.5" />
                      <span>پاسخ مطب</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setDeleteTarget(review)}
                      aria-label="حذف نظر"
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-rose-50/80 text-rose-600 transition-colors hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 rounded-xl bg-secondary/45 p-3.5 text-sm leading-7 text-foreground/90">
                  {review.comment}
                </p>

                {review.staffReply && !isReplying && (
                  <div className="mt-3 rounded-xl border border-brand/25 bg-brand/5 px-3.5 py-2.5 text-xs leading-6 text-foreground">
                    <span className="font-bold text-brand">پاسخ مطب: </span>
                    {review.staffReply}
                  </div>
                )}

                {isReplying && (
                  <div className="mt-3 space-y-2 rounded-xl border border-brand/30 bg-background p-3">
                    <textarea
                      rows={2}
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      placeholder="پاسخ رسمی مطب را وارد کنید (خالی گذاشتن باعث حذف پاسخ می‌شود)..."
                      className="w-full resize-none rounded-lg border border-border bg-card p-2.5 text-xs leading-6 outline-none focus:border-brand"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyingId(null)}
                        className="h-8 cursor-pointer rounded-lg border border-border px-3 text-xs font-semibold text-muted-foreground"
                      >
                        انصراف
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSaveReply(review.id)}
                        className="h-8 cursor-pointer rounded-lg bg-brand px-3.5 text-xs font-bold text-brand-foreground hover:bg-brand-bright disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        ذخیره پاسخ
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Manual Create Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCreateOpen(false);
          }}
        >
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              aria-label="بستن پنجره"
              className="group absolute left-5 top-5 flex size-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-all duration-200 hover:scale-105 hover:rounded-full hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
            >
              <X className="size-5 transition-transform duration-200 group-hover:rotate-90" />
            </button>

            <h3 className="text-base font-extrabold text-foreground">
              افزودن دستی نظر مراجع (تایید و منتشر شده)
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              برای ثبت نظراتی که مراجعین در مطب، واتساپ یا اینستاگرام ارسال کرده‌اند.
            </p>

            <form onSubmit={handleCreateManual} className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">نام مراجع *</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="مثلاً: مریم ح."
                    className="h-9 w-full rounded-xl border border-border bg-background px-3 text-xs outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">امتیاز (۱ تا ۵)</label>
                  <select
                    value={newRating}
                    onChange={(e) => setNewRating(Number(e.target.value))}
                    className="h-9 w-full cursor-pointer rounded-xl border border-border bg-background px-3 text-xs outline-none focus:border-brand"
                  >
                    {[5, 4, 3, 2, 1].map((v) => (
                      <option key={v} value={v}>
                        {v} ستاره
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">مدت گذشته از عمل</label>
                <input
                  list="duration-options"
                  value={newDuration}
                  onChange={(e) => setNewDuration(e.target.value)}
                  placeholder="مثلاً: ۶ ماه پس از عمل"
                  className="h-9 w-full rounded-xl border border-border bg-background px-3 text-xs outline-none focus:border-brand"
                />
                <datalist id="duration-options">
                  {POST_OP_DURATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">متن نظر *</label>
                <textarea
                  required
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="متن تجربه و نظر مراجع..."
                  className="w-full resize-none rounded-xl border border-border bg-background p-3 text-xs leading-6 outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  پاسخ مطب (اختیاری)
                </label>
                <textarea
                  rows={2}
                  value={newReply}
                  onChange={(e) => setNewReply(e.target.value)}
                  placeholder="پاسخ رسمی مطب..."
                  className="w-full resize-none rounded-xl border border-border bg-background p-3 text-xs leading-6 outline-none focus:border-brand"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={newFeatured}
                    onChange={(e) => setNewFeatured(e.target.checked)}
                    className="size-4 cursor-pointer accent-brand"
                  />
                  <span>نمایش ویژه در صفحه اصلی</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-9 cursor-pointer rounded-xl border border-border px-4 text-xs font-semibold text-muted-foreground"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground hover:bg-brand-bright disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {creating && <Loader2 className="size-3.5 animate-spin" />}
                  <span>ثبت و انتشار</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {deleteTarget && typeof document !== "undefined"
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              onClick={() =>
                busyId !== deleteTarget.id && setDeleteTarget(null)
              }
              className="fixed inset-0 z-50 flex items-center justify-center bg-primary/60 p-4 backdrop-blur-xs"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                      <Trash2 className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-extrabold text-foreground">
                        حذف کامل نظر مراجع
                      </h3>
                      <p className="mt-0.5 text-[11px] font-medium text-rose-600">
                        این عملیات قابل بازگشت نیست
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === deleteTarget.id}
                    onClick={() => setDeleteTarget(null)}
                    aria-label="بستن"
                    className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-all duration-200 hover:rotate-90 hover:rounded-full hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-50"
                  >
                    <X className="size-4.5" />
                  </button>
                </div>

                <p className="mt-4 text-xs leading-6 text-muted-foreground sm:text-sm">
                  آیا از حذف کامل نظر{" "}
                  <strong className="font-bold text-foreground">
                    «{deleteTarget.patientName}»
                  </strong>{" "}
                  مطمئن هستید؟ این نظر برای همیشه از سیستم حذف می‌شود.
                </p>

                <div className="mt-5 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={busyId === deleteTarget.id}
                    onClick={() => setDeleteTarget(null)}
                    className="h-10 cursor-pointer rounded-xl border border-border bg-background px-4 text-xs font-bold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
                  >
                    انصراف
                  </button>
                  <button
                    type="button"
                    disabled={busyId === deleteTarget.id}
                    onClick={() => void confirmDelete()}
                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white shadow-sm shadow-rose-600/20 transition-colors hover:bg-rose-700 disabled:opacity-50"
                  >
                    {busyId === deleteTarget.id ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                    <span>تایید و حذف</span>
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
