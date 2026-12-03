import type { Metadata } from "next";
import { CareGuidePage } from "@/features/care-guide";

export const metadata: Metadata = {
  title: "مراقبت‌های قبل و بعد از عمل بینی | دکتر معتقدی",
  description:
    "راهنمای کامل سوالات و مراقبت‌های قبل و بعد از جراحی زیبایی بینی؛ آمادگی‌های پیش از عمل، تغذیه، خواب، شستشو و دوران نقاهت.",
};

export default function CareGuideRoute() {
  return <CareGuidePage />;
}
