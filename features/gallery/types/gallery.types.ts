export type GalleryCategory =
  | "all"
  | "natural"
  | "semi-fantasy"
  | "revision"
  | "septorhinoplasty";

export interface GalleryCategoryOption {
  id: GalleryCategory;
  label: string;
}

export interface GalleryCaseItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, "all">;
  categoryLabel: string;
  noseType: string;
  postOpTime: string;
  summary: string;
  beforeImage?: string | null;
  afterImage?: string | null;
  combinedImage?: string | null;
  beforeLabel?: string;
  afterLabel?: string;
}
