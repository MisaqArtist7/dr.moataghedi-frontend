import type { Metadata } from "next";
import { redirect } from "next/navigation";
// import { PatientProfilePage } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "کلینیک دکتر بابک معتقدی",
};

export default function PatientProfileRoute() {
  redirect("/");
  // return <PatientProfilePage />;
}
