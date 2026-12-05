import Link from "next/link";
import { Home, LayoutDashboard, ShieldAlert } from "lucide-react";
import { ErrorPageShell } from "@/components/shared/ErrorPageShell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ForbiddenPage() {
  return (
    <ErrorPageShell
      code="403"
      badge="عدم دسترسی"
      title="شما مجوز مشاهده این بخش را ندارید"
      description="دسترسی به این صفحه محدود به نقش‌های مجاز کلینیک (منشی یا مدیر سیستم) است. در صورت نیاز می‌توانید به پنل کاربری یا صفحه اصلی برگردید."
      icon={<ShieldAlert className="size-8" />}
      tone="destructive"
      actions={
        <>
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-11 w-full rounded-xl px-5 text-sm font-semibold sm:w-auto"
            )}
          >
            <LayoutDashboard className="size-4" />
            <span>بازگشت به پنل کاربری</span>
          </Link>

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
