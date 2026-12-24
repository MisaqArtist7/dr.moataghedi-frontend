import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
// import { PatientConsultationsPage } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "کلینیک دکتر بابک معتقدی",
};

export default function DashboardConsultationsRoute() {
  permanentRedirect("/");
  // return <PatientConsultationsPage />;
}
