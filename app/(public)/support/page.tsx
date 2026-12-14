import type { Metadata } from "next";
import { redirect } from "next/navigation";
// import { SupportPage } from "@/features/support";

export const metadata: Metadata = {
  title: "تماس با مطب | دکتر بابک معتقدی",
  description: "شماره‌های تماس منشی و مطب دکتر بابک معتقدی.",
};

export default function SupportRoute() {
  redirect("/#contact");
  // return <SupportPage />;
}
