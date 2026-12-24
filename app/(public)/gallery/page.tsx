import type { Metadata } from "next";
import { GalleryPage } from "@/features/gallery";

export const metadata: Metadata = {
  title: "گالری نمونه کارها (قبل و بعد عمل بینی) | دکتر معتقدی",
  description:
    "مشاهده گالری نمونه نتایج قبل و بعد جراحی زیبایی بینی (طبیعی، نیمه‌فانتزی، ترمیمی و سپتورینوپلاستی) توسط دکتر معتقدی.",
  alternates: {
    canonical: "/gallery",
  },
};

export default function GalleryRoute() {
  return <GalleryPage />;
}
