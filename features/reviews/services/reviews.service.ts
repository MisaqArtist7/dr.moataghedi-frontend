import { apiClient } from "@/lib/api-client";
import type { PaginationMeta } from "@/types/api.types";
import type {
  AdminReview,
  AdminReviewsResponse,
  CreateAdminReviewPayload,
  CreatePublicReviewPayload,
  PublicReview,
  PublicReviewsResponse,
  ReviewStatus,
  UpdateAdminReviewPayload,
} from "../types/reviews.types";

export async function fetchPublicReviews(params?: {
  page?: number;
  limit?: number;
  featured?: boolean;
}): Promise<{ data: PublicReviewsResponse; meta?: PaginationMeta }> {
  const search = new URLSearchParams();
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.featured !== undefined) {
    search.set("featured", String(params.featured));
  }
  const qs = search.toString();
  const res = await apiClient.get<PublicReviewsResponse>(
    `/reviews${qs ? `?${qs}` : ""}`
  );
  return { data: res.data, meta: res.meta };
}

export async function submitPublicReview(
  payload: CreatePublicReviewPayload
): Promise<{ data: PublicReview; message: string }> {
  const res = await apiClient.post<PublicReview>("/reviews", payload);
  return { data: res.data, message: res.message };
}

export async function fetchAdminReviews(params?: {
  page?: number;
  limit?: number;
  status?: ReviewStatus;
  search?: string;
}): Promise<{ data: AdminReviewsResponse; meta?: PaginationMeta }> {
  const search = new URLSearchParams();
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.status) search.set("status", params.status);
  if (params?.search?.trim()) search.set("search", params.search.trim());
  const qs = search.toString();
  const res = await apiClient.get<AdminReviewsResponse>(
    `/reviews/admin${qs ? `?${qs}` : ""}`
  );
  return { data: res.data, meta: res.meta };
}

export async function createAdminReview(
  payload: CreateAdminReviewPayload
): Promise<AdminReview> {
  const res = await apiClient.post<AdminReview>("/reviews/admin", payload);
  return res.data;
}

export async function updateAdminReview(
  id: string,
  payload: UpdateAdminReviewPayload
): Promise<AdminReview> {
  const res = await apiClient.patch<AdminReview>(
    `/reviews/admin/${id}`,
    payload
  );
  return res.data;
}

export async function deleteAdminReview(id: string): Promise<void> {
  await apiClient.delete(`/reviews/admin/${id}`);
}
