import type { Metadata } from "next";
import { redirect } from "next/navigation";
// import { PatientTicketsPage } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "کلینیک دکتر بابک معتقدی",
};

export default function PatientTicketsRoute() {
  redirect("/");
  // return <PatientTicketsPage />;
}
