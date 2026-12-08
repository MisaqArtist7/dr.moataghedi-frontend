"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Lock,
  MessageSquareHeart,
  Send,
  Star,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { submitPublicReview } from "../services/reviews.service";
import {
  POST_OP_DURATION_OPTIONS,
  PROCEDURE_TYPE_OPTIONS,
  RATING_LABELS,
} from "../types/reviews.types";

interface ReviewSubmissionModalProps {
  open: boolean;
  onClose: () => void;
  defaultPatientName?: string;
  defaultPhone?: string;
}

export function ReviewSubmissionModal({
  open,
  onClose,
  defaultPatientName = "",
  defaultPhone = "",
}: ReviewSubmissionModalProps) {
  const [patientName, setPatientName] = useState(defaultPatientName);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [procedureType, setProcedureType] = useState("");
  const [postOpDuration, setPostOpDuration] = useState("");
  const [wouldRecommend, setWouldRecommend] = useState(true);
  const [comment, setComment] = useState("");
  const [phone, setPhone] = useState(defaultPhone);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setErrorMessage(null);
      if (!patientName && defaultPatientName) {
        setPatientName(defaultPatientName);
      }
      if (!phone && defaultPhone) {
        setPhone(defaultPhone);
      }
    }
  }, [open, defaultPatientName, defaultPhone, patientName, phone]);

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
    setProcedureType("");
    setPostOpDuration("");
    setRating(5);
    setWouldRecommend(true);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = patientName.trim();
    const trimmedComment = comment.trim();
    const trimmedPhone = phone.trim();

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
        procedureType: procedureType.trim() || null,
        postOpDuration: postOpDuration.trim() || null,
        wouldRecommend,
        phone: trimmedPhone || null,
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
          className="absolute left-5 top-5 flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-center gap-3 pl-10">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <MessageSquareHeart className="size-5" />
          </span>
          <div>
            <h3
              id="review-modal-title"
              className="text-lg font-extrabold text-foreground"
            >
              ثبت نظر و نظرسنجی مراجعین
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              تجربه شما به مراجعین آینده برای تصمیم‌گیری آگاهانه کمک می‌کند.
            </p>
          </div>
        </div>

        {successMessage ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
            <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
            <h4 className="mt-3 text-base font-extrabold text-emerald-900">
              سپاس از ثبت تجربه ارزشمند شما
            </h4>
            <p className="mt-2 text-sm leading-7 text-emerald-800">
              {successMessage}
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-emerald-600 px-6 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
            >
              متوجه شدم
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Rating */}
            <div className="rounded-2xl border border-border/80 bg-secondary/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-foreground">
                  میزان رضایت کلی شما چقدر بوده است؟ *
                </label>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                  {activeRating} از ۵ — {RATING_LABELS[activeRating]}
                </span>
              </div>
              <div
                className="mt-3 flex items-center justify-center gap-2"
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
                      className="rounded-xl p-1.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      <Star
                        className={cn(
                          "size-7 transition-colors",
                          filled
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground/35"
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name & Phone */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="review-patient-name"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  نام یا نام نمایشی *
                </label>
                <input
                  id="review-patient-name"
                  type="text"
                  required
                  maxLength={120}
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="مثلاً: سارا م. یا سارا محمدی"
                  className="h-10 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus:border-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="review-phone"
                  className="mb-1.5 flex items-center gap-1 text-xs font-bold text-foreground"
                >
                  <span>شماره تماس (اختیاری)</span>
                  <Lock className="size-3 text-muted-foreground" />
                </label>
                <input
                  id="review-phone"
                  type="tel"
                  dir="ltr"
                  maxLength={15}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09123456789"
                  className="h-10 w-full rounded-xl border border-border bg-background px-3.5 text-left text-sm text-foreground outline-none transition-colors focus:border-brand"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  کاملاً محرمانه می‌ماند و در سایت نمایش داده نمی‌شود.
                </p>
              </div>
            </div>

            {/* Procedure type */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-foreground">
                نوع عمل یا خدمت (اختیاری)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PROCEDURE_TYPE_OPTIONS.map((option) => {
                  const selected = procedureType === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() =>
                        setProcedureType(selected ? "" : option)
                      }
                      className={cn(
                        "rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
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

            {/* Post-op duration */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-foreground">
                مدت زمان گذشته از عمل / مراجعه (اختیاری)
              </label>
              <div className="flex flex-wrap gap-1.5">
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
                        "rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
                        selected
                          ? "border-brand bg-brand/15 text-brand"
                          : "border-border bg-background text-muted-foreground hover:border-brand/50 hover:text-foreground"
                      )}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Would recommend */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-background px-4 py-3">
              <span className="text-xs font-bold text-foreground">
                آیا دکتر معتقدی را به دیگران پیشنهاد می‌کنید؟
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setWouldRecommend(true)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors",
                    wouldRecommend
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  )}
                >
                  <ThumbsUp className="size-3.5" />
                  <span>بله، حتماً</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWouldRecommend(false)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors",
                    !wouldRecommend
                      ? "border-rose-400 bg-rose-50 text-rose-700"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  )}
                >
                  <ThumbsDown className="size-3.5" />
                  <span>خیر</span>
                </button>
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
                className="h-10 rounded-xl border border-border px-4 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>در حال ارسال...</span>
                  </>
                ) : (
                  <>
                    <Send className="size-3.5" />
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
