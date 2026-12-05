import type { Metadata } from "next";
import { StaffConsultationsPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "مدیریت نوبت‌های مشاوره | دکتر بابک معتقدی",
};

export default function AdminConsultationsRoute() {
  return <StaffConsultationsPage />;
}
