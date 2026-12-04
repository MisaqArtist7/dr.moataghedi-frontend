import { apiClient } from "@/lib/api-client";
import { NOSE_TYPE_LABELS, type NoseType } from "@/types/api.types";
import type {
  GalleryCaseItem,
  GalleryCategoryOption,
} from "../types/gallery.types";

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
  noseType?: NoseType | null;
  postOpDuration?: string | null;
  beforeImageUrl: string;
  beforeImageAlt?: string | null;
  beforeLabel?: string | null;
  afterImageUrl?: string | null;
  afterImageAlt?: string | null;
  afterLabel?: string | null;
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export function mapBackendGalleryItem(item: BackendGalleryItem): GalleryCaseItem {
  const categorySlug = item.category?.slug || "natural";
  const categoryLabel = item.category?.name || "نمونه کار";
  const noseTypeLabel = item.noseType
    ? NOSE_TYPE_LABELS[item.noseType]
    : "رینوپلاستی";

  return {
    id: item.id,
    title: item.title,
    category: categorySlug,
    categoryLabel,
    noseType: noseTypeLabel,
    postOpTime: item.postOpDuration || "نتیجه پس از عمل",
    summary: item.summary,
    beforeImage: item.afterImageUrl ? item.beforeImageUrl : null,
    afterImage: item.afterImageUrl ?? null,
    combinedImage: !item.afterImageUrl ? item.beforeImageUrl : null,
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
