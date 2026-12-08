export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface PublicReview {
  id: string;
  patientName: string;
  rating: number;
  comment: string;
  procedureType: string | null;
  postOpDuration: string | null;
  wouldRecommend: boolean;
  isFeatured: boolean;
  staffReply: string | null;
  createdAt: string;
}

export interface ReviewsSummary {
  totalApproved: number;
  averageRating: number;
  recommendPercentage: number;
}

export interface PublicReviewsResponse {
  items: PublicReview[];
  summary: ReviewsSummary;
}

export interface AdminReview extends PublicReview {
  phone: string | null;
  status: ReviewStatus;
  userId: string | null;
  reviewedById: string | null;
  reviewedAt: string | null;
  updatedAt: string;
  reviewedBy: {
    id: string;
    fullName: string | null;
    phone: string;
    role: string;
  } | null;
}

export interface ReviewsAdminStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  averageRating: number;
  recommendPercentage: number;
}

export interface AdminReviewsResponse {
  items: AdminReview[];
  stats: ReviewsAdminStats;
}

export interface CreatePublicReviewPayload {
  patientName: string;
  rating: number;
  comment: string;
  procedureType?: string | null;
  postOpDuration?: string | null;
  wouldRecommend: boolean;
  phone?: string | null;
}

export interface CreateAdminReviewPayload extends CreatePublicReviewPayload {
  status?: ReviewStatus;
  isFeatured?: boolean;
  staffReply?: string | null;
}

export interface UpdateAdminReviewPayload {
  patientName?: string;
  rating?: number;
  comment?: string;
  procedureType?: string | null;
  postOpDuration?: string | null;
  wouldRecommend?: boolean;
  status?: ReviewStatus;
  isFeatured?: boolean;
  staffReply?: string | null;
}

export const PROCEDURE_TYPE_OPTIONS = [
  "رینوپلاستی طبیعی",
  "رینوپلاستی نیمه‌فانتزی",
  "جراحی بینی گوشتی",
  "جراحی بینی استخوانی",
  "سپتورینوپلاستی (انحراف + زیبایی)",
  "جراحی ترمیمی بینی",
  "مشاوره تخصصی",
] as const;

export const POST_OP_DURATION_OPTIONS = [
  "پس از جلسه مشاوره",
  "۱ تا ۳ ماه پس از عمل",
  "۶ ماه پس از عمل",
  "۱ سال پس از عمل",
  "بیش از ۱ سال پس از عمل",
] as const;

export const RATING_LABELS: Record<number, string> = {
  1: "ناراضی",
  2: "متوسط رو به پایین",
  3: "متوسط",
  4: "خوب و راضی",
  5: "عالی و کاملاً راضی",
};

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  PENDING: "در انتظار تایید",
  APPROVED: "تایید و منتشر شده",
  REJECTED: "رد شده",
};

export const REVIEW_STATUS_STYLES: Record<ReviewStatus, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  REJECTED: "border-rose-200 bg-rose-50 text-rose-800",
};
