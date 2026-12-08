"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Loader2,
  MessageSquareHeart,
  MessageSquareReply,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import {
  createAdminReview,
  deleteAdminReview,
  fetchAdminReviews,
  POST_OP_DURATION_OPTIONS,
  PROCEDURE_TYPE_OPTIONS,
  REVIEW_STATUS_LABELS,
  REVIEW_STATUS_STYLES,
  updateAdminReview,
  type AdminReview,
  type ReviewsAdminStats,
  type ReviewStatus,
} from "@/features/reviews";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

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
  const [error, setError] = useState<string | null>(null);

  // Staff reply inline state
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");

  // Manual create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [newProcedure, setNewProcedure] = useState("");
  const [newDuration, setNewDuration] = useState("");
  const [newRecommend, setNewRecommend] = useState(true);
  const [newFeatured, setNewFeatured] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [newReply, setNewReply] = useState("");
  const [creating, setCreating] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminReviews({
        page: 1,
        limit: 50,
        status: statusFilter === "ALL" ? undefined : statusFilter,
        search: search.trim() || undefined,
      });
      setReviews(res.data.items);
      setStats(res.data.stats);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "خطا در دریافت لیست نظرات مراجعین."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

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
      await loadReviews();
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

  async function handleDelete(id: string) {
    if (!window.confirm("آیا از حذف کامل این نظر مطمئن هستید؟")) return;
    setBusyId(id);
    setError(null);
    try {
      await deleteAdminReview(id);
      await loadReviews();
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
        procedureType: newProcedure.trim() || null,
        postOpDuration: newDuration.trim() || null,
        wouldRecommend: newRecommend,
        isFeatured: newFeatured,
        status: "APPROVED",
        staffReply: newReply.trim() || null,
      });
      setCreateOpen(false);
      setNewName("");
      setNewRating(5);
      setNewProcedure("");
      setNewDuration("");
      setNewRecommend(true);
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

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">کل نظرات</p>
          <p className="mt-2 text-2xl font-extrabold text-foreground">
            {stats.total.toLocaleString("fa-IR")}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-xs">
          <p className="text-xs font-medium text-amber-800">در انتظار تایید</p>
          <p className="mt-2 text-2xl font-extrabold text-amber-900">
            {stats.pending.toLocaleString("fa-IR")}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-xs">
          <p className="text-xs font-medium text-emerald-800">تایید و منتشرشده</p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-900">
            {stats.approved.toLocaleString("fa-IR")}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">
            میانگین امتیاز / پیشنهاد
          </p>
          <div className="mt-2 flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-xl font-extrabold text-foreground">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              {stats.averageRating.toLocaleString("fa-IR")}
            </span>
            <span className="text-xs font-bold text-emerald-700">
              {stats.recommendPercentage.toLocaleString("fa-IR")}٪ پیشنهاد
            </span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "ALL", label: "همه", count: stats.total },
              { key: "PENDING", label: "در انتظار تایید", count: stats.pending },
              { key: "APPROVED", label: "تایید شده", count: stats.approved },
              { key: "REJECTED", label: "رد شده", count: stats.rejected },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors",
                statusFilter === tab.key
                  ? "border-brand bg-brand text-brand-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-brand/50 hover:text-foreground"
              )}
            >
              <span>{tab.label}</span>
              <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px]">
                {tab.count.toLocaleString("fa-IR")}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-60 sm:flex-none">
            <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو در نام، متن، تماس..."
              className="h-9 w-full rounded-xl border border-border bg-background pr-9 pl-3 text-xs text-foreground outline-none focus:border-brand"
            />
          </div>

          <button
            type="button"
            onClick={() => void loadReviews()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground hover:border-brand/50"
          >
            <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
            <span>بروزرسانی</span>
          </button>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-bold text-brand-foreground hover:bg-brand-bright"
          >
            <Plus className="size-4" />
            <span>افزودن نظر دستی</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-border bg-card py-16 text-sm text-muted-foreground">
          <Loader2 className="ml-2 size-5 animate-spin text-brand" />
          <span>در حال بارگذاری نظرات...</span>
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center">
          <MessageSquareHeart className="mx-auto size-10 text-muted-foreground/40" />
          <p className="mt-3 text-sm font-bold text-foreground">
            نظری برای نمایش یافت نشد
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            نظرات جدید مراجعین از فرم نظرسنجی صفحه اصلی در این بخش نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const isBusy = busyId === review.id;
            const isReplying = replyingId === review.id;

            return (
              <div
                key={review.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors hover:border-brand/35"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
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
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          review.wouldRecommend
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        )}
                      >
                        {review.wouldRecommend ? (
                          <>
                            <ThumbsUp className="size-3" />
                            <span>پیشنهاد می‌کند</span>
                          </>
                        ) : (
                          <>
                            <ThumbsDown className="size-3" />
                            <span>پیشنهاد نمی‌کند</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "size-3.5",
                              i < review.rating
                                ? "fill-current"
                                : "text-muted-foreground/25"
                            )}
                          />
                        ))}
                      </span>
                      {review.procedureType && <span>{review.procedureType}</span>}
                      {review.postOpDuration && (
                        <span>• {review.postOpDuration}</span>
                      )}
                      {review.phone && (
                        <span
                          dir="ltr"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-foreground"
                        >
                          <Phone className="size-3 text-muted-foreground" />
                          {review.phone}
                        </span>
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
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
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
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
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
                        "inline-flex h-8 items-center gap-1 rounded-lg border px-3 text-xs font-bold transition-colors disabled:opacity-50",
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
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground hover:border-brand/50 disabled:opacity-50"
                    >
                      <MessageSquareReply className="size-3.5" />
                      <span>پاسخ مطب</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(review.id)}
                      aria-label="حذف نظر"
                      className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-rose-600 hover:border-rose-300 hover:bg-rose-50 disabled:opacity-50"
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
                        className="h-8 rounded-lg border border-border px-3 text-xs font-semibold text-muted-foreground"
                      >
                        انصراف
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSaveReply(review.id)}
                        className="h-8 rounded-lg bg-brand px-3.5 text-xs font-bold text-brand-foreground hover:bg-brand-bright disabled:opacity-50"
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
              className="absolute left-5 top-5 flex size-8 items-center justify-center rounded-xl border border-border text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>

            <h3 className="text-base font-extrabold text-foreground">
              افزودن دستی نظر مراجع (منتشر شده)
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
                    className="h-9 w-full rounded-xl border border-border bg-background px-3 text-xs outline-none focus:border-brand"
                  >
                    {[5, 4, 3, 2, 1].map((v) => (
                      <option key={v} value={v}>
                        {v} ستاره
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">نوع عمل / خدمت</label>
                  <input
                    list="procedure-options"
                    value={newProcedure}
                    onChange={(e) => setNewProcedure(e.target.value)}
                    placeholder="مثلاً: رینوپلاستی طبیعی"
                    className="h-9 w-full rounded-xl border border-border bg-background px-3 text-xs outline-none focus:border-brand"
                  />
                  <datalist id="procedure-options">
                    {PROCEDURE_TYPE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} />
                    ))}
                  </datalist>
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
                <label className="inline-flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={newRecommend}
                    onChange={(e) => setNewRecommend(e.target.checked)}
                    className="size-4 accent-brand"
                  />
                  <span>پیشنهاد به دیگران</span>
                </label>
                <label className="inline-flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={newFeatured}
                    onChange={(e) => setNewFeatured(e.target.checked)}
                    className="size-4 accent-brand"
                  />
                  <span>نمایش ویژه در صفحه اصلی</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-9 rounded-xl border border-border px-4 text-xs font-semibold text-muted-foreground"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground hover:bg-brand-bright disabled:opacity-50"
                >
                  {creating && <Loader2 className="size-3.5 animate-spin" />}
                  <span>ثبت و انتشار</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
