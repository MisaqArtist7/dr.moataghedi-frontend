import { Suspense } from "react";
import type { Metadata } from "next";
import { VerifyOtpForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "تایید کد یک‌بارمصرف | دکتر معتقدی",
  description: "وارد کردن کد ۶ رقمی تایید شماره موبایل جهت ورود یا ثبت‌نام در کلینیک دکتر معتقدی.",
};

function VerifyOtpFallback() {
  return (
    <div className="space-y-4 py-4">
      <div className="h-6 w-32 animate-pulse rounded-lg bg-muted" />
      <div className="h-8 w-52 animate-pulse rounded-lg bg-muted" />
      <div className="grid grid-cols-6 gap-2 pt-2">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="h-13 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
      <div className="h-12 w-full animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<VerifyOtpFallback />}>
      <VerifyOtpForm />
    </Suspense>
  );
}
