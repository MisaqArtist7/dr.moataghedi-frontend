import type { Metadata } from "next";
import { LoginForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "ورود به حساب کاربری | دکتر معتقدی",
  description: "ورود امن با شماره موبایل و کد یک‌بارمصرف به پنل مراجعین کلینیک دکتر معتقدی.",
};

export default function LoginPage() {
  return <LoginForm />;
}
