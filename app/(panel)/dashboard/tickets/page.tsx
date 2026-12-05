import type { Metadata } from "next";
import { PatientTicketsPage } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "تیکت‌های من | دکتر بابک معتقدی",
};

export default function PatientTicketsRoute() {
  return <PatientTicketsPage />;
}
