"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquareHeart,
  Send,
  Star,
  UserRound,
  X,
} from "lucide-react";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { submitPublicReview } from "../services/reviews.service";
import {
  POST_OP_DURATION_OPTIONS,
  RATING_LABELS,
} from "../types/reviews.types";

interface ReviewSubmissionModalProps {
  open: boolean;
  onClose: () => void;
  defaultPatientName?: string;
}

export function ReviewSubmissionModal({
  open,
  onClose,
  defaultPatientName = "",
}: ReviewSubmissionModalProps) {
  const [patientName, setPatientName] = useState(defaultPatientName);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [postOpDuration, setPostOpDuration] = useState("");
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setErrorMessage(null);
      if (!patientName && defaultPatientName) {
        setPatientName(defaultPatientName);
      }
    }
  }, [open, defaultPatientName, patientName]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activeRating = hoverRating ?? rating;

  function resetAndClose() {
    setSuccessMessage(null);
    setErrorMessage(null);
    setComment("");
    setPostOpDuration("");
    setRating(5);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = patientName.trim();
    const trimmedComment = comment.trim();

    if (trimmedName.length < 2) {
      setErrorMessage("لطفاً نام یا نام نمایشی خود را وارد کنید (حداقل ۲ کاراکتر).");
      return;
    }
    if (trimmedComment.length < 10) {
      setErrorMessage("لطفاً متن نظر خود را کامل‌تر بنویسید (حداقل ۱۰ کاراکتر).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitPublicReview({
        patientName: trimmedName,
        rating,
        comment: trimmedComment,
        postOpDuration: postOpDuration.trim() || null,
      });
      setSuccessMessage(
        res.message ||
          "نظر شما با موفقیت ثبت شد و پس از تایید مدیریت در سایت نمایش داده می‌شود."
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("ثبت نظر با خطا مواجه شد. لطفاً مجدداً تلاش کنید.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="بستن پنجره"
          className="group absolute left-5 top-5 flex size-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-all duration-200 hover:scale-105 hover:rounded-full hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
        >
          <X className="size-5 transition-transform duration-200 group-hover:rotate-90" />
        </button>

        <div className="flex items-center gap-3.5 pl-12">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <MessageSquareHeart className="size-6" />
          </span>
          <div>
            <h3
              id="review-modal-title"
              className="text-lg font-extrabold text-foreground"
            >
              ثبت نظر و نظرسنجی مراجعین
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              تجربه شما پس از بررسی و تایید مطب در سایت منتشر می‌شود.
            </p>
          </div>
        </div>

        {successMessage ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
            <CheckCircle2 className="mx-auto size-14 text-emerald-600" />
            <h4 className="mt-3 text-base font-extrabold text-emerald-900">
              سپاس از ثبت تجربه ارزشمند شما
            </h4>
            <p className="mt-2 text-sm leading-7 text-emerald-800">
              {successMessage}
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-5 inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-emerald-600 px-6 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
            >
              متوجه شدم
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Star Rating */}
            <div className="rounded-2xl border border-border/80 bg-secondary/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-foreground">
                  امتیاز شما به تجربه مراجعه و نتیجه *
                </label>
                <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800">
                  {activeRating.toLocaleString("fa-IR")} از ۵ —{" "}
                  {RATING_LABELS[activeRating]}
                </span>
              </div>
              <div
                className="mt-3.5 flex items-center justify-center gap-2.5"
                onMouseLeave={() => setHoverRating(null)}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled = star <= activeRating;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      aria-label={`امتیاز ${star} از ۵`}
                      className="cursor-pointer rounded-2xl p-1.5 transition-transform duration-150 hover:scale-115 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      <Star
                        className={cn(
                          "size-9 transition-colors sm:size-10",
                          filled
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground/30"
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name */}
            <div>
              <label
                htmlFor="review-patient-name"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-foreground"
              >
                <UserRound className="size-4 text-brand" />
                <span>نام یا نام نمایشی *</span>
              </label>
              <input
                id="review-patient-name"
                type="text"
                required
                maxLength={120}
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="مثلاً: سارا م. یا سارا محمدی"
                className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus:border-brand"
              />
            </div>

            {/* Post-op duration */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-foreground">
                <Clock className="size-4 text-brand" />
                <span>مدت زمان گذشته از عمل / مراجعه (اختیاری)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {POST_OP_DURATION_OPTIONS.map((option) => {
                  const selected = postOpDuration === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() =>
                        setPostOpDuration(selected ? "" : option)
                      }
                      className={cn(
                        "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                        selected
                          ? "border-brand bg-brand text-brand-foreground"
                          : "border-border bg-background text-muted-foreground hover:border-brand/50 hover:text-foreground"
                      )}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comment */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="review-comment"
                  className="text-xs font-bold text-foreground"
                >
                  متن نظر و تجربه شما *
                </label>
                <span className="text-[11px] text-muted-foreground">
                  {comment.length} / ۱۵۰۰
                </span>
              </div>
              <textarea
                id="review-comment"
                required
                rows={4}
                maxLength={1500}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="از تجربه مشاوره، روند عمل، برخورد تیم مطب، کیفیت تنفس و رضایت از نتیجه برایمان بنویسید..."
                className="w-full resize-none rounded-xl border border-border bg-background p-3.5 text-sm leading-7 text-foreground outline-none transition-colors focus:border-brand"
              />
            </div>

            {errorMessage && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {errorMessage}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={resetAndClose}
                className="h-10 cursor-pointer rounded-xl border border-border px-4 text-xs font-semibold text-muted-foreground transition-colors hover:border-border/80 hover:text-foreground"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>در حال ارسال...</span>
                  </>
                ) : (
                  <>
                    <Send className="size-4" />
                    <span>ثبت نظر</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
