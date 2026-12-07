import type { Metadata } from "next";
import { SurgeryProcessPage } from "@/features/process";

export const metadata: Metadata = {
  title: "مراحل عمل بینی | دکتر بابک معتقدی",
  description:
    "راهنمای کامل مراحل جراحی زیبایی بینی؛ شرایط حداقل و حداکثر سن، رزرو آنلاین یا حضوری نوبت ویزیت، آزمایش‌های قبل از عمل، عکاسی پزشکی و آمادگی روز جراحی.",
};

export default function ProcessRoute() {
  return <SurgeryProcessPage />;
}
