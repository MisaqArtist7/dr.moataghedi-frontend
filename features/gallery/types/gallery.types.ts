export type GalleryCategory = string;

export interface GalleryCategoryOption {
  id: GalleryCategory;
  label: string;
}

export interface GalleryCaseItem {
  id: string;
  title: string;
  category: string;
  categoryLabel: string;
  noseType: string;
  postOpTime: string;
  summary: string;
  description?: string | null;
  beforeImage?: string | null;
  afterImage?: string | null;
  combinedImage?: string | null;
  beforeLabel?: string;
  afterLabel?: string;
}
