import type { Metadata } from "next";
import { AboutDoctorPage } from "@/features/about";

export const metadata: Metadata = {
  title: "درباره دکتر بابک معتقدی | فوق تخصص جراحی پلاستیک و زیبایی",
  description:
    "آشنایی با سوابق علمی، افتخارات، رویکرد جراحی زیبایی بینی، نشانی و ساعات کاری مطب دکتر بابک معتقدی در تهران.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutRoute() {
  return <AboutDoctorPage />;
}
