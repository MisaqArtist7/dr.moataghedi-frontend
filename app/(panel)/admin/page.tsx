import type { Metadata } from "next";
import { AdminPanelPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "پنل مدیریت سیستم | دکتر بابک معتقدی",
  description:
    "مدیریت کاربران، نقش‌های دسترسی و نوبت‌های مشاوره کلینیک دکتر بابک معتقدی.",
};

export default function AdminRoute() {
  return <AdminPanelPage />;
}
