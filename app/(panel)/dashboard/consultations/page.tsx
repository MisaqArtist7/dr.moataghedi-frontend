import type { Metadata } from "next";
import { PatientConsultationsPage } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "نوبت‌های مشاوره من | دکتر بابک معتقدی",
  description:
    "مشاهده وضعیت درخواست‌های ویزیت حضوری و آنلاین، زمان حضور و شماره نوبت.",
};

export default function DashboardConsultationsRoute() {
  return <PatientConsultationsPage />;
}
