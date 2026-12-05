"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { ErrorPageShell } from "@/components/shared/ErrorPageShell";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ErrorPage({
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
    <ErrorPageShell
      code="500"
      badge="خطای غیرمنتظره"
      title="مشکلی در بارگذاری این بخش پیش آمد"
      description="به‌نظر می‌رسد خطایی در سرور یا ارتباط با سرویس رخ داده است. می‌توانید دوباره تلاش کنید یا به صفحه اصلی بازگردید."
      icon={<AlertTriangle className="size-8" />}
      tone="destructive"
      referenceId={digest}
      actions={
        <>
          <Button
            type="button"
            size="lg"
            onClick={() => retry()}
            className="h-11 w-full cursor-pointer rounded-xl px-5 text-sm font-semibold sm:w-auto"
          >
            <RefreshCw className="size-4" />
            <span>تلاش مجدد</span>
          </Button>

          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 w-full rounded-xl border-border bg-card px-5 text-sm font-semibold text-foreground sm:w-auto"
            )}
          >
            <Home className="size-4 text-brand" />
            <span>صفحه اصلی</span>
          </Link>
        </>
      }
    />
  );
}
