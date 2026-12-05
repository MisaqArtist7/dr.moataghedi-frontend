"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import "./globals.css";

export default function GlobalErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : undefined;

  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="flex min-h-full flex-col items-center justify-center bg-background px-5 py-14 font-sans text-foreground">
        <main className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-xl shadow-primary/10">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="size-8" />
          </div>

          <p
            dir="ltr"
            className="mt-4 font-mono text-5xl font-black tracking-tight text-primary"
          >
            500
          </p>

          <h1 className="mt-3 text-xl font-extrabold text-foreground">
            خطای بحرانی در بارگذاری سایت
          </h1>

          <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
            متأسفانه مشکلی در بارگذاری صفحه رخ داد. لطفاً روی دکمه زیر کلیک کنید
            تا صفحه مجدداً بارگذاری شود.
          </p>

          {digest ? (
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground">
              <span>کد خطا:</span>
              <span dir="ltr" className="font-mono font-bold text-foreground">
                {digest}
              </span>
            </p>
          ) : null}

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <RefreshCw className="size-4" />
              <span>تلاش مجدد</span>
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
