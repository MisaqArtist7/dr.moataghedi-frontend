import type { Metadata } from "next";
import { redirect } from "next/navigation";
// import { PatientConsultationsPage } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "کلینیک دکتر بابک معتقدی",
};

export default function DashboardConsultationsRoute() {
  redirect("/");
  // return <PatientConsultationsPage />;
}
