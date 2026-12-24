import type { Metadata } from "next";
import { LandingPage } from "@/features/landing";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Physician",
      "@id": "https://dr-motaghedi.ir/#physician",
      name: "دکتر بابک معتقدی",
      url: "https://dr-motaghedi.ir",
      image: "https://dr-motaghedi.ir/dr.moataghedi.png",
      medicalSpecialty: "PlasticSurgery",
      description:
        "فوق تخصص جراحی پلاستیک، ترمیمی و سوختگی در تهران؛ تمرکز ویژه بر جراحی بینی‌های گوشتی، استخوانی و ترمیمی.",
      telephone: "+982188661818",
      address: {
        "@type": "PostalAddress",
        streetAddress:
          "خیابان ظفر، بزرگراه مدرس، خیابان دستگردی، پلاک ۳۵۴، ساختمان پزشکان",
        addressLocality: "تهران",
        addressCountry: "IR",
      },
    },
    {
      "@type": "WebPage",
      "@id": "https://dr-motaghedi.ir/#webpage",
      url: "https://dr-motaghedi.ir",
      name: "دکتر بابک معتقدی | فوق تخصص جراحی پلاستیک و زیبایی بینی در تهران",
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: "https://dr-motaghedi.ir/dr.moataghedi.png",
      },
      about: { "@id": "https://dr-motaghedi.ir/#physician" },
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />
      <LandingPage />
    </>
  );
}
