import type { Metadata } from "next";
import { redirect } from "next/navigation";
// import { StaffConsultationsPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "مدیریت سیستم | دکتر بابک معتقدی",
};

export default function AdminConsultationsRoute() {
  redirect("/admin");
  // return <StaffConsultationsPage />;
}
