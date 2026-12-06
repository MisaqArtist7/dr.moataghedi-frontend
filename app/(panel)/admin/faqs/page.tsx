import type { Metadata } from "next";
import { StaffFaqsPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "سوالات متداول | دکتر بابک معتقدی",
  description:
    "مدیریت سوالات متداول قبل و بعد از عمل و صفحه اصلی با تگ، عنوان و توضیحات.",
};

export default function AdminFaqsRoute() {
  return <StaffFaqsPage />;
}
