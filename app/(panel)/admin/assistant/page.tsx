import type { Metadata } from "next";
import { StaffAssistantPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "سوالات دستیار هوشمند | دکتر بابک معتقدی",
  description:
    "افزودن، ویرایش و حذف سوالات پیشنهادی و پاسخ‌های دستیار هوشمند کلینیک.",
};

export default function AdminAssistantRoute() {
  return <StaffAssistantPage />;
}
