import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
// import { ConsultationPage } from "@/features/consultations";

export const metadata: Metadata = {
  title: "تماس و نوبت‌دهی | دکتر بابک معتقدی",
  description:
    "تماس مستقیم با مطب دکتر بابک معتقدی جهت هماهنگی و رزرو نوبت ویزیت حضوری.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function ConsultationRoute() {
  permanentRedirect("/#contact");
  // return <ConsultationPage />;
}
