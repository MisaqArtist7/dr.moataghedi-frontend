import Link from "next/link";
import { CalendarCheck2, Compass, Home, Images } from "lucide-react";
import { ErrorPageShell } from "@/components/shared/ErrorPageShell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFoundPage() {
  return (
    <ErrorPageShell
      code="404"
      badge="صفحه یافت نشد"
      title="صفحه‌ای که دنبال آن بودید پیدا نشد"
      description="ممکن است آدرس را اشتباه وارد کرده باشید یا این صفحه جابه‌جا و حذف شده باشد. می‌توانید از مسیرهای زیر ادامه دهید."
      icon={<Compass className="size-8" />}
      actions={
        <>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-11 w-full rounded-xl px-5 text-sm font-semibold sm:w-auto"
            )}
          >
            <Home className="size-4" />
            <span>بازگشت به صفحه اصلی</span>
          </Link>

          {/* <Link
            href="/consultation"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 w-full rounded-xl border-border bg-card px-5 text-sm font-semibold text-foreground sm:w-auto"
            )}
          >
            <CalendarCheck2 className="size-4 text-brand" />
            <span>رزرو نوبت مشاوره</span>
          </Link> */}
          <a
            href="tel:+989919393800"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 w-full rounded-xl border-border bg-card px-5 text-sm font-semibold text-foreground sm:w-auto"
            )}
          >
            <CalendarCheck2 className="size-4 text-brand" />
            <span>تماس با مطب</span>
          </a>
        </>
      }
      quickLinks={
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-muted-foreground">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-brand"
          >
            <Images className="size-3.5 text-brand" />
            <span>گالری نمونه کارها</span>
          </Link>
        </div>
      }
    />
  );
}
