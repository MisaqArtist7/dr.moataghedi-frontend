import { apiClient } from "@/lib/api-client";
import { env } from "@/lib/env";
import { NOSE_TYPE_LABELS, type NoseType } from "@/types/api.types";
import type {
  GalleryCaseItem,
  GalleryCategoryOption,
} from "../types/gallery.types";

const BACKEND_ORIGIN = env.apiUrl.replace(/\/api\/v1\/?$/, "");

export function resolveGalleryImageUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/uploads/")) {
    return `${BACKEND_ORIGIN}${trimmed}`;
  }
  return trimmed;
}

export interface BackendGalleryCategory {
  id: string;
  name: string;
  slug: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface BackendGalleryItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description?: string | null;
  categoryId: string;
  noseType?: NoseType | null;
  postOpDuration?: string | null;
  beforeImageUrl: string;
  beforeImageAlt?: string | null;
  beforeLabel?: string | null;
  afterImageUrl?: string | null;
  afterImageAlt?: string | null;
  afterLabel?: string | null;
  isFeatured?: boolean;
  isPublished?: boolean;
  sortOrder?: number;
  createdAt?: string;
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export interface CreateGalleryItemPayload {
  title: string;
  summary: string;
  description?: string | null;
  categoryId: string;
  noseType?: NoseType | null;
  postOpDuration?: string | null;
  beforeImageUrl: string;
  beforeLabel?: string;
  afterImageUrl?: string | null;
  afterLabel?: string;
  isFeatured?: boolean;
  isPublished?: boolean;
  sortOrder?: number;
}

export type UpdateGalleryItemPayload = Partial<CreateGalleryItemPayload>;

export function mapBackendGalleryItem(item: BackendGalleryItem): GalleryCaseItem {
  const categorySlug = item.category?.slug || "natural";
  const categoryLabel = item.category?.name || "نمونه کار";
  const noseTypeLabel = item.noseType
    ? NOSE_TYPE_LABELS[item.noseType]
    : "رینوپلاستی";

  const beforeUrl = resolveGalleryImageUrl(item.beforeImageUrl);
  const afterUrl = resolveGalleryImageUrl(item.afterImageUrl);

  return {
    id: item.id,
    title: item.title,
    category: categorySlug,
    categoryLabel,
    noseType: noseTypeLabel,
    postOpTime: item.postOpDuration || "نتیجه پس از عمل",
    summary: item.summary,
    description: item.description ?? null,
    beforeImage: afterUrl ? beforeUrl : null,
    afterImage: afterUrl,
    combinedImage: !afterUrl ? beforeUrl : null,
    beforeLabel: item.beforeLabel ?? undefined,
    afterLabel: item.afterLabel ?? undefined,
  };
}

export async function fetchGalleryCategories(): Promise<
  GalleryCategoryOption[]
> {
  const res = await apiClient.get<BackendGalleryCategory[]>(
    "/gallery/categories",
    { skipAuthRefresh: true }
  );
  return [
    { id: "all", label: "همه نمونه‌ها" },
    ...res.data.map((cat) => ({
      id: cat.slug,
      label: cat.name,
    })),
  ];
}

export async function fetchGalleryItems(params?: {
  page?: number;
  limit?: number;
  categorySlug?: string;
  noseType?: NoseType;
  featured?: boolean;
}): Promise<GalleryCaseItem[]> {
  const search = new URLSearchParams();
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.categorySlug && params.categorySlug !== "all") {
    search.set("categorySlug", params.categorySlug);
  }
  if (params?.noseType) search.set("noseType", params.noseType);
  if (params?.featured !== undefined) {
    search.set("featured", String(params.featured));
  }

  const query = search.toString();
  const res = await apiClient.get<BackendGalleryItem[]>(
    `/gallery${query ? `?${query}` : ""}`,
    { skipAuthRefresh: true }
  );

  return res.data.map(mapBackendGalleryItem);
}

// ---- Staff / Admin Gallery APIs ----

export async function fetchAdminGalleryCategories(): Promise<
  BackendGalleryCategory[]
> {
  const res = await apiClient.get<BackendGalleryCategory[]>(
    "/gallery/categories/admin"
  );
  return res.data;
}

export async function createGalleryCategory(payload: {
  name: string;
  sortOrder?: number;
  isActive?: boolean;
}): Promise<BackendGalleryCategory> {
  const res = await apiClient.post<BackendGalleryCategory>(
    "/gallery/categories",
    payload
  );
  return res.data;
}

export async function deleteGalleryCategory(id: string): Promise<void> {
  await apiClient.delete(`/gallery/categories/${id}`);
}

export async function fetchAdminGalleryItems(params?: {
  page?: number;
  limit?: number;
}): Promise<BackendGalleryItem[]> {
  const search = new URLSearchParams();
  search.set("page", String(params?.page ?? 1));
  search.set("limit", String(params?.limit ?? 50));
  const res = await apiClient.get<BackendGalleryItem[]>(
    `/gallery/admin/list?${search.toString()}`
  );
  return res.data;
}

export async function uploadGalleryImage(
  dataUrl: string
): Promise<{ url: string; size: number }> {
  const res = await apiClient.post<{ url: string; size: number }>(
    "/gallery/upload",
    { dataUrl }
  );
  return res.data;
}

export async function createGalleryItem(
  payload: CreateGalleryItemPayload
): Promise<BackendGalleryItem> {
  const res = await apiClient.post<BackendGalleryItem>("/gallery", payload);
  return res.data;
}

export async function updateGalleryItem(
  id: string,
  payload: UpdateGalleryItemPayload
): Promise<BackendGalleryItem> {
  const res = await apiClient.patch<BackendGalleryItem>(
    `/gallery/${id}`,
    payload
  );
  return res.data;
}

export async function deleteGalleryItem(id: string): Promise<void> {
  await apiClient.delete(`/gallery/${id}`);
}
