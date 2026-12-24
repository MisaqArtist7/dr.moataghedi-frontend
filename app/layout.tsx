import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import { AuthProvider } from "@/features/auth";
import "./globals.css";

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://dr-motaghedi.ir"),
  title: "دکتر بابک معتقدی | فوق تخصص جراحی پلاستیک و زیبایی بینی در تهران",
  description:
    "دکتر بابک معتقدی، فوق تخصص جراحی پلاستیک، ترمیمی و سوختگی در تهران؛ عضو انجمن جراحان پلاستیک ایران و انجمن زیبایی آمریکا با تمرکز ویژه بر جراحی بینی‌های گوشتی، استخوانی و ترمیمی.",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    url: "https://dr-motaghedi.ir",
    siteName: "دکتر بابک معتقدی",
    title: "دکتر بابک معتقدی | فوق تخصص جراحی پلاستیک و زیبایی بینی در تهران",
    description:
      "دکتر بابک معتقدی، فوق تخصص جراحی پلاستیک، ترمیمی و سوختگی در تهران؛ عضو انجمن جراحان پلاستیک ایران و انجمن زیبایی آمریکا با تمرکز ویژه بر جراحی بینی‌های گوشتی، استخوانی و ترمیمی.",
    images: [
      {
        url: "/dr.moataghedi.png",
        width: 800,
        height: 820,
        alt: "دکتر بابک معتقدی — فوق تخصص جراحی پلاستیک، ترمیمی و سوختگی",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "دکتر بابک معتقدی | فوق تخصص جراحی پلاستیک و زیبایی بینی در تهران",
    description:
      "دکتر بابک معتقدی، فوق تخصص جراحی پلاستیک، ترمیمی و سوختگی در تهران.",
    images: ["/dr.moataghedi.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col overflow-x-clip bg-background text-foreground font-sans select-none">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
