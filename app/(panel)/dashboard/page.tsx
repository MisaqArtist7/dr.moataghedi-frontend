import type { Metadata } from "next";
import { redirect } from "next/navigation";
// import { DashboardPage } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "کلینیک دکتر بابک معتقدی",
};

export default function DashboardRoute() {
  redirect("/");
  // return <DashboardPage />;
}
