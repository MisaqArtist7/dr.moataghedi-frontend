import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
// import { PatientTicketsPage } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "کلینیک دکتر بابک معتقدی",
};

export default function PatientTicketsRoute() {
  permanentRedirect("/");
  // return <PatientTicketsPage />;
}
