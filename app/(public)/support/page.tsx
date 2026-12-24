import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
// import { SupportPage } from "@/features/support";

export const metadata: Metadata = {
  title: "تماس با مطب | دکتر بابک معتقدی",
  description: "شماره‌های تماس منشی و مطب دکتر بابک معتقدی.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function SupportRoute() {
  permanentRedirect("/#contact");
  // return <SupportPage />;
}
