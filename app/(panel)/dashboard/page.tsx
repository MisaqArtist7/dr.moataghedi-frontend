import type { Metadata } from "next";
import { DashboardPage } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "پنل کاربری | دکتر بابک معتقدی",
  description:
    "مشاهده اطلاعات حساب کاربری و وضعیت نوبت‌های مشاوره در کلینیک دکتر بابک معتقدی.",
};

export default function DashboardRoute() {
  return <DashboardPage />;
}
