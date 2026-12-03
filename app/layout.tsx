import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "دکتر معتقدی | جراحی زیبایی و ترمیمی بینی (رینوپلاستی)",
  description:
    "کلینیک تخصصی جراحی زیبایی بینی دکتر معتقدی؛ طراحی اختصاصی متناسب با آناتومی چهره، حفظ کامل عملکرد تنفسی و تکنیک‌های مدرن کم‌تهاجمی.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans selection:bg-primary/15 selection:text-primary">
        {children}
      </body>
    </html>
  );
}
