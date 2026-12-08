import type { Metadata } from "next";
import { StaffReviewsPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "نظرات و نظرسنجی مراجعین | دکتر بابک معتقدی",
  description:
    "بررسی، تایید، پاسخ و مدیریت نظرات و نظرسنجی‌های ثبت‌شده توسط مراجعین.",
};

export default function AdminReviewsRoute() {
  return <StaffReviewsPage />;
}
