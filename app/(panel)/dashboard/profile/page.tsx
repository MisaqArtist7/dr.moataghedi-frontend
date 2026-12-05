import type { Metadata } from "next";
import { PatientProfilePage } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "اطلاعات من | دکتر بابک معتقدی",
  description:
    "مشاهده اطلاعات هویتی و حساب کاربری در کلینیک دکتر بابک معتقدی.",
};

export default function PatientProfileRoute() {
  return <PatientProfilePage />;
}
