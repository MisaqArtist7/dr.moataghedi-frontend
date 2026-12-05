import Link from "next/link";
import { Home, LockKeyhole, LogIn } from "lucide-react";
import { ErrorPageShell } from "@/components/shared/ErrorPageShell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function UnauthorizedPage() {
  return (
    <ErrorPageShell
      code="401"
      badge="نیاز به ورود"
      title="برای مشاهده این صفحه باید وارد حساب کاربری شوید"
      description="نشست کاربری شما منقضی شده یا هنوز وارد سیستم نشده‌اید. لطفاً با شماره موبایل خود وارد شوید تا دسترسی شما فعال گردد."
      icon={<LockKeyhole className="size-8" />}
      actions={
        <>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-11 w-full rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground hover:bg-brand-bright sm:w-auto"
            )}
          >
            <LogIn className="size-4" />
            <span>ورود یا ثبت‌نام</span>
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
