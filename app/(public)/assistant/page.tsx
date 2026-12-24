import type { Metadata } from "next";
import { AssistantPage } from "@/features/assistant";

export const metadata: Metadata = {
  title: "دستیار هوشمند کلینیک | دکتر بابک معتقدی",
  description:
    "گفتگو با دستیار هوشمند کلینیک جراحی زیبایی بینی دکتر بابک معتقدی برای دریافت پاسخ فوری به سوالات هزینه‌ها، مراقبت‌ها و نوبت‌دهی.",
  alternates: {
    canonical: "/assistant",
  },
};

export default function AssistantRoute() {
  return <AssistantPage />;
}
