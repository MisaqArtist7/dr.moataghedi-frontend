import type { Metadata } from "next";
import { StaffTicketsPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "مدیریت تیکت‌های مراجعین | دکتر بابک معتقدی",
};

export default function AdminTicketsRoute() {
  return <StaffTicketsPage />;
}
