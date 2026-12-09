"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Images,
  MessageSquareHeart,
  MessageSquarePlus,
  MessageSquareQuote,
  Star,
  UserRound,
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
  {
    cardHover: "hover:border-rose-300 hover:shadow-lg hover:shadow-rose-500/15",
    quoteBox:
      "bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 group-hover:bg-rose-600 group-hover:text-white group-hover:ring-rose-600",
    avatar: "bg-rose-100 text-rose-700",
  },
  {
    cardHover: "hover:border-sky-300 hover:shadow-lg hover:shadow-sky-500/15",
    quoteBox:
      "bg-sky-50 text-sky-600 ring-1 ring-sky-200/80 group-hover:bg-sky-600 group-hover:text-white group-hover:ring-sky-600",
    avatar: "bg-sky-100 text-sky-700",
  },
  {
    cardHover:
      "hover:border-violet-300 hover:shadow-lg hover:shadow-violet-500/15",
    quoteBox:
      "bg-violet-50 text-violet-600 ring-1 ring-violet-200/80 group-hover:bg-violet-600 group-hover:text-white group-hover:ring-violet-600",
    avatar: "bg-violet-100 text-violet-700",
  },
  {
    cardHover: "hover:border-teal-300 hover:shadow-lg hover:shadow-teal-500/15",
    quoteBox:
      "bg-teal-50 text-teal-600 ring-1 ring-teal-200/80 group-hover:bg-teal-600 group-hover:text-white group-hover:ring-teal-600",
    avatar: "bg-teal-100 text-teal-700",
  },
  {
    cardHover:
      "hover:border-orange-300 hover:shadow-lg hover:shadow-orange-500/15",
    quoteBox:
      "bg-orange-50 text-orange-600 ring-1 ring-orange-200/80 group-hover:bg-orange-500 group-hover:text-white group-hover:ring-orange-500",
    avatar: "bg-orange-100 text-orange-700",
  },
  {
    cardHover: "hover:border-pink-300 hover:shadow-lg hover:shadow-pink-500/15",
    quoteBox:
      "bg-pink-50 text-pink-600 ring-1 ring-pink-200/80 group-hover:bg-pink-600 group-hover:text-white group-hover:ring-pink-600",
    avatar: "bg-pink-100 text-pink-700",
  },
  {
    cardHover: "hover:border-cyan-300 hover:shadow-lg hover:shadow-cyan-500/15",
    quoteBox:
      "bg-cyan-50 text-cyan-600 ring-1 ring-cyan-200/80 group-hover:bg-cyan-600 group-hover:text-white group-hover:ring-cyan-600",
    avatar: "bg-cyan-100 text-cyan-700",
  },
  {
    cardHover:
      "hover:border-fuchsia-300 hover:shadow-lg hover:shadow-fuchsia-500/15",
    quoteBox:
      "bg-fuchsia-50 text-fuchsia-600 ring-1 ring-fuchsia-200/80 group-hover:bg-fuchsia-600 group-hover:text-white group-hover:ring-fuchsia-600",
    avatar: "bg-fuchsia-100 text-fuchsia-700",
  },
  {
    cardHover: "hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/15",
    quoteBox:
      "bg-blue-50 text-blue-600 ring-1 ring-blue-200/80 group-hover:bg-blue-600 group-hover:text-white group-hover:ring-blue-600",
    avatar: "bg-blue-100 text-blue-700",
  },
];

const FALLBACK_REVIEWS: PublicReview[] = TESTIMONIALS.map((item) => ({
  id: item.id,
  patientName: item.patientName,
  rating: 5,
  comment: item.quote,
  procedureType: null,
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
        const res = await fetchPublicReviews({ page: 1, limit: 12 });
        if (!cancelled) {
          setReviews(res.data.items);
          setSummary(res.data.summary);
        }
      } catch {
        // Keep static showcase fallback only when backend is unreachable
      }
    }
    void loadReviews();
    return () => {
      cancelled = true;
    };
  }, []);

  const roundedAvg = summary ? Math.round(summary.averageRating) : 5;

  return (
    <section id="testimonials" className="overflow-hidden py-20 sm:py-24">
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
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                <div
                  className="inline-flex items-center gap-0.5 text-amber-400"
                  aria-label={`میانگین امتیاز ${summary.averageRating} از ۵`}
                >
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className={cn(
                        "size-4",
                        starIdx < roundedAvg
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/25"
                      )}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <span className="font-bold text-foreground">
                  {summary.averageRating.toLocaleString("fa-IR")} از ۵
                </span>
                <span aria-hidden="true">•</span>
                <span>
                  بر اساس{" "}
                  <strong className="text-foreground">
                    {summary.totalApproved.toLocaleString("fa-IR")}
                  </strong>{" "}
                  نظر تاییدشده
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright"
            >
              <MessageSquarePlus className="size-4" />
              <span>ثبت نظر و تجربه شما</span>
            </button>

            <Link
              href="/gallery"
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-border bg-card px-4 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand"
            >
              <Images className="size-4 text-brand" />
              <span>گالری نمونه کارها</span>
              <ArrowLeft className="size-3.5" />
            </Link>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
            <MessageSquareQuote className="mx-auto size-10 text-brand/60" />
            <p className="mt-3 text-sm font-bold text-foreground">
              هنوز نظری منتشر نشده است
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              اولین نفری باشید که تجربه خود را ثبت می‌کند.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-5 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright"
            >
              <MessageSquarePlus className="size-4" />
              <span>ثبت اولین نظر</span>
            </button>
          </div>
        ) : reviews.length === 1 ? (
          <div className="mt-12 flex justify-center">
            {reviews.map((item, idx) => {
              const style = TESTIMONIAL_STYLES[idx % TESTIMONIAL_STYLES.length];

              return (
                <figure
                  key={item.id}
                  className={cn(
                    "group flex w-full max-w-md flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5",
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
                        <MessageSquareHeart
                          className="size-5"
                          aria-hidden="true"
                        />
                      </span>

                      <div
                        className="flex items-center gap-1 rounded-full bg-amber-50/80 px-2.5 py-1 text-amber-500 ring-1 ring-amber-200/70"
                        aria-label={`امتیاز ${item.rating} از ۵`}
                      >
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={cn(
                              "size-4",
                              starIdx < item.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted-foreground/25"
                            )}
                            aria-hidden="true"
                          />
                        ))}
                        <span className="mr-1 text-[11px] font-bold text-amber-800">
                          {item.rating.toLocaleString("fa-IR")}/۵
                        </span>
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

                  <figcaption className="mt-6 flex items-center gap-3 border-t border-border/80 pt-4">
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full",
                        style.avatar
                      )}
                      aria-hidden="true"
                    >
                      <UserRound className="size-4.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">
                        {item.patientName}
                      </p>
                      {item.postOpDuration && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {item.postOpDuration}
                        </p>
                      )}
                    </div>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Continuous Single-Row Marquee Slider (Matching FeaturedGallerySection) */}
      {reviews.length >= 2 ? (
        <div dir="ltr" className="relative mt-12 w-full overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-background/70 to-transparent sm:w-14"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-background/70 to-transparent sm:w-14"
          />

          <div
            className="animate-marquee-ltr flex w-max py-2 hover:[animation-play-state:paused]"
            style={{
              animationDuration: `${Math.max(45, reviews.length * 11)}s`,
            }}
          >
            {[0, 1].map((groupIndex) => (
              <div
                key={groupIndex}
                aria-hidden={groupIndex === 1 ? true : undefined}
                className="flex shrink-0 items-stretch gap-6 pr-6"
              >
                {reviews.map((item, idx) => {
                  const style =
                    TESTIMONIAL_STYLES[idx % TESTIMONIAL_STYLES.length];

                  return (
                    <figure
                      key={`${groupIndex}-${item.id}`}
                      dir="rtl"
                      className={cn(
                        "group flex w-[300px] shrink-0 flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 sm:w-[360px]",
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
                            <MessageSquareHeart
                              className="size-5"
                              aria-hidden="true"
                            />
                          </span>

                          <div
                            className="flex items-center gap-1 rounded-full bg-amber-50/80 px-2.5 py-1 text-amber-500 ring-1 ring-amber-200/70"
                            aria-label={`امتیاز ${item.rating} از ۵`}
                          >
                            {Array.from({ length: 5 }).map((_, starIdx) => (
                              <Star
                                key={starIdx}
                                className={cn(
                                  "size-4",
                                  starIdx < item.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-muted-foreground/25"
                                )}
                                aria-hidden="true"
                              />
                            ))}
                            <span className="mr-1 text-[11px] font-bold text-amber-800">
                              {item.rating.toLocaleString("fa-IR")}/۵
                            </span>
                          </div>
                        </div>

                        <blockquote className="mt-4 line-clamp-4 text-sm leading-7 text-foreground/90">
                          «{item.comment}»
                        </blockquote>

                        {item.staffReply && (
                          <div className="mt-4 line-clamp-3 rounded-2xl border border-brand/20 bg-brand/5 px-3.5 py-2.5 text-xs leading-6 text-foreground/85">
                            <span className="font-bold text-brand">
                              پاسخ مطب:{" "}
                            </span>
                            {item.staffReply}
                          </div>
                        )}
                      </div>

                      <figcaption className="mt-6 flex items-center gap-3 border-t border-border/80 pt-4">
                        <span
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-full",
                            style.avatar
                          )}
                          aria-hidden="true"
                        >
                          <UserRound className="size-4.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-foreground">
                            {item.patientName}
                          </p>
                          {item.postOpDuration && (
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {item.postOpDuration}
                            </p>
                          )}
                        </div>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <ReviewSubmissionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultPatientName={user?.fullName ?? ""}
      />
    </section>
  );
}
