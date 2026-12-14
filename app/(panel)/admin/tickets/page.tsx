import type { Metadata } from "next";
import { redirect } from "next/navigation";
// import { StaffTicketsPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "مدیریت سیستم | دکتر بابک معتقدی",
};

export default function AdminTicketsRoute() {
  redirect("/admin");
  // return <StaffTicketsPage />;
}
