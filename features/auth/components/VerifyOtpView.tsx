import { Suspense } from "react";
import { KeyRound } from "lucide-react";
import { VerifyOtpForm } from "./VerifyOtpForm";

function OtpSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-16 rounded-2xl bg-muted" />
      <div className="grid grid-cols-6 gap-2.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-13 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="h-12 rounded-xl bg-muted" />
    </div>
  );
}

export function VerifyOtpView() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <KeyRound className="size-5" />
        </span>
        <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
          تایید شماره موبایل
        </h1>
        <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
          کد تایید ۶ رقمی پیامک‌شده را در کادرهای زیر وارد کنید.
        </p>
      </div>

      <Suspense fallback={<OtpSkeleton />}>
        <VerifyOtpForm />
      </Suspense>
    </div>
  );
}
