import type { Metadata } from "next";
import { ConsultationPage } from "@/features/consultations";

export const metadata: Metadata = {
  title: "رزرو و پیگیری نوبت مشاوره | دکتر بابک معتقدی",
  description:
    "ثبت درخواست مشاوره حضوری و آنلاین جراحی زیبایی بینی با دکتر بابک معتقدی در تهران و پیگیری آنلاین وضعیت نوبت با کد پیگیری.",
};

export default function ConsultationRoute() {
  return <ConsultationPage />;
}
