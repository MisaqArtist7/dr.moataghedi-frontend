import type { Metadata } from "next";
import { SecretaryPanelPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "پنل منشی مطب | دکتر بابک معتقدی",
  description: "مدیریت نوبت‌های مشاوره و لیست مراجعین مطب دکتر بابک معتقدی.",
};

export default function SecretaryRoute() {
  return <SecretaryPanelPage />;
}
