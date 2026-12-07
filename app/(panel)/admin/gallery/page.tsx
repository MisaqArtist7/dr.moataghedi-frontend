import type { Metadata } from "next";
import { StaffGalleryPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "مدیریت گالری نمونه کارها | دکتر بابک معتقدی",
  description:
    "افزودن، ویرایش، دسته‌بندی و حذف تصاویر قبل و بعد جراحی زیبایی بینی در پنل مدیریت کلینیک.",
};

export default function AdminGalleryRoute() {
  return <StaffGalleryPage />;
}
