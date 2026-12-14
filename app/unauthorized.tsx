import Link from "next/link";
import { Home, LockKeyhole, ShieldCheck } from "lucide-react";
import { ErrorPageShell } from "@/components/shared/ErrorPageShell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function UnauthorizedPage() {
  return (
    <ErrorPageShell
      code="401"
      badge="نیاز به احراز هویت"
      title="برای مشاهده این صفحه باید وارد پنل مدیریت شوید"
      description="نشست کاربری شما منقضی شده یا هنوز وارد سیستم نشده‌اید."
      icon={<LockKeyhole className="size-8" />}
      actions={
        <>
          <Link
            href="/admin"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-11 w-full rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground hover:bg-brand-bright sm:w-auto"
            )}
          >
            <ShieldCheck className="size-4" />
            <span>ورود به پنل مدیریت</span>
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
