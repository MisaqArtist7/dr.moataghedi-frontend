import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "ثبت‌نام | دکتر معتقدی",
  description: "ایجاد حساب کاربری مراجع جدید در کلینیک تخصصی جراحی زیبایی بینی دکتر معتقدی.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
