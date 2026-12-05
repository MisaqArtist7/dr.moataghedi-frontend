import type { Metadata } from "next";
import { SupportPage } from "@/features/support";

export const metadata: Metadata = {
  title: "تماس با مطب و ارسال سوال اختصاصی | دکتر بابک معتقدی",
  description:
    "شماره‌های تماس منشی و مطب دکتر بابک معتقدی و فرم ارسال سوال اختصاصی برای دریافت پاسخ در پنل کاربری.",
};

export default function SupportRoute() {
  return <SupportPage />;
}
