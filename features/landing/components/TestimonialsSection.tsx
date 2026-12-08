"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Images,
  MessageSquarePlus,
  MessageSquareQuote,
  Quote,
  Star,
  ThumbsUp,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import {
  fetchPublicReviews,
  ReviewSubmissionModal,
  type PublicReview,
  type ReviewsSummary,
} from "@/features/reviews";
import { cn } from "@/lib/utils";
import { TESTIMONIALS } from "../data/landing-content";

const TESTIMONIAL_STYLES = [
  {
    cardHover:
      "hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/15",
    quoteBox:
      "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600",
    avatar: "bg-emerald-100 text-emerald-700",
  },
  {
    cardHover:
      "hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/15",
    quoteBox:
      "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80 group-hover:bg-indigo-600 group-hover:text-white group-hover:ring-indigo-600",
    avatar: "bg-indigo-100 text-indigo-700",
  },
  {
    cardHover:
      "hover:border-amber-300 hover:shadow-lg hover:shadow-amber-500/15",
    quoteBox:
      "bg-amber-50 text-amber-600 ring-1 ring-amber-200/80 group-hover:bg-amber-500 group-hover:text-white group-hover:ring-amber-500",
    avatar: "bg-amber-100 text-amber-700",
  },
];

const FALLBACK_REVIEWS: PublicReview[] = TESTIMONIALS.map((item) => ({
  id: item.id,
  patientName: item.patientName,
  rating: 5,
  comment: item.quote,
  procedureType: item.procedure,
  postOpDuration: item.timeframe,
  wouldRecommend: true,
  isFeatured: true,
  staffReply: null,
  createdAt: "",
}));

export function TestimonialsSection() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<PublicReview[]>(FALLBACK_REVIEWS);
  const [summary, setSummary] = useState<ReviewsSummary | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadReviews() {
      try {
        const res = await fetchPublicReviews({ page: 1, limit: 6 });
        if (!cancelled && res.data.items.length > 0) {
          setReviews(res.data.items);
          setSummary(res.data.summary);
        }
      } catch {
        // Keep static showcase fallback when backend is offline
      }
    }
    void loadReviews();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="testimonials" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 text-xs font-semibold text-brand">
              <MessageSquareQuote className="size-3.5" aria-hidden="true" />
              <span>نظرسنجی و تجربه مراجعین</span>
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              صدای مراجعینی که با آرامش نتیجه را تجربه کرده‌اند
            </h2>
            {summary && summary.totalApproved > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 font-bold text-foreground">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  <span>{summary.averageRating.toLocaleString("fa-IR")} از ۵</span>
                </span>
                <span aria-hidden="true">•</span>
                <span>
                  بر اساس{" "}
                  <strong className="text-foreground">
                    {summary.totalApproved.toLocaleString("fa-IR")}
                  </strong>{" "}
                  نظر تاییدشده
                </span>
                <span aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <ThumbsUp className="size-3.5" />
                  <span>
                    {summary.recommendPercentage.toLocaleString("fa-IR")}٪ پیشنهاد به دیگران
                  </span>
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright"
            >
              <MessageSquarePlus className="size-4" />
              <span>ثبت نظر و تجربه شما</span>
            </button>

            <Link
              href="/gallery"
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand"
            >
              <Images className="size-4 text-brand" />
              <span>گالری نمونه کارها</span>
              <ArrowLeft className="size-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {reviews.map((item, idx) => {
            const style = TESTIMONIAL_STYLES[idx % TESTIMONIAL_STYLES.length];
            const initial = item.patientName.trim().charAt(0) || "م";
            const metaLine = [item.procedureType, item.postOpDuration]
              .filter(Boolean)
              .join(" • ");

            return (
              <figure
                key={item.id}
                className={cn(
                  "group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5",
                  style.cardHover
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        "flex size-10 items-center justify-center rounded-2xl transition-colors duration-200",
                        style.quoteBox
                      )}
                    >
                      <Quote className="size-5" aria-hidden="true" />
                    </span>

                    <div
                      className="flex items-center gap-0.5 text-amber-400"
                      aria-label={`امتیاز ${item.rating} از ۵`}
                    >
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          className={cn(
                            "size-3.5",
                            starIdx < item.rating
                              ? "fill-current text-amber-400"
                              : "text-muted-foreground/25"
                          )}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>

                  <blockquote className="mt-4 text-sm leading-7 text-foreground/90">
                    «{item.comment}»
                  </blockquote>

                  {item.staffReply && (
                    <div className="mt-4 rounded-2xl border border-brand/20 bg-brand/5 px-3.5 py-2.5 text-xs leading-6 text-foreground/85">
                      <span className="font-bold text-brand">پاسخ مطب: </span>
                      {item.staffReply}
                    </div>
                  )}
                </div>

                <figcaption className="mt-6 flex items-center justify-between gap-3 border-t border-border/80 pt-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold",
                        style.avatar
                      )}
                      aria-hidden="true"
                    >
                      {initial}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">
                        {item.patientName}
                      </p>
                      {metaLine && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {metaLine}
                        </p>
                      )}
                    </div>
                  </div>

                  {item.wouldRecommend && (
                    <span
                      title="پیشنهاد به دیگران"
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700"
                    >
                      <ThumbsUp className="size-3" />
                      <span>پیشنهاد شده</span>
                    </span>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      <ReviewSubmissionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultPatientName={user?.fullName ?? ""}
        defaultPhone={user?.phone ?? ""}
      />
    </section>
  );
}
