import Image from "next/image";
import Link from "next/link";
import { SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";

interface ErrorPageShellProps {
  code: string;
  badge: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  tone?: "brand" | "destructive";
  referenceId?: string;
  actions: React.ReactNode;
  quickLinks?: React.ReactNode;
}

export function ErrorPageShell({
  code,
  badge,
  title,
  description,
  icon,
  tone = "brand",
  referenceId,
  actions,
  quickLinks,
}: ErrorPageShellProps) {
  const isDestructive = tone === "destructive";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-5 py-14 text-foreground sm:px-6">
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-28 left-1/2 -z-10 h-[360px] w-[620px] -translate-x-1/2 rounded-full blur-3xl",
          isDestructive ? "bg-destructive/10" : "bg-brand-soft/90"
        )}
      />

      {/* Brand Logo */}
      <Link
        href="/"
        className="mb-8 flex items-center"
        aria-label={`صفحه اصلی کلینیک ${SITE_INFO.doctorName}`}
      >
        <Image
          src="/logo.png"
          alt={`لوگو ${SITE_INFO.doctorName}`}
          width={160}
          height={60}
          priority
          className="h-12 w-auto object-contain dark:hidden sm:h-13"
        />
        <Image
          src="/logo-white.png"
          alt={`لوگو ${SITE_INFO.doctorName}`}
          width={160}
          height={60}
          priority
          className="hidden h-12 w-auto object-contain dark:block sm:h-13"
        />
      </Link>

      {/* Main Card */}
      <main className="w-full max-w-lg rounded-3xl border border-border bg-card p-7 text-center shadow-xl shadow-primary/8 sm:p-10">
        <div
          className={cn(
            "mx-auto flex size-16 items-center justify-center rounded-2xl",
            isDestructive
              ? "bg-destructive/10 text-destructive"
              : "bg-brand-soft text-brand"
          )}
        >
          {icon}
        </div>

        <div className="mt-5 flex items-center justify-center gap-2">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
              isDestructive
                ? "bg-destructive/10 text-destructive"
                : "bg-brand-soft text-primary"
            )}
          >
            {badge}
          </span>
        </div>

        <p
          dir="ltr"
          className="mt-3 font-mono text-5xl font-black tracking-tight text-primary sm:text-6xl"
        >
          {code}
        </p>

        <h1 className="mt-3 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          {title}
        </h1>

        <p className="mx-auto mt-2.5 max-w-md text-sm leading-7 text-muted-foreground">
          {description}
        </p>

        {referenceId ? (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-border bg-background/70 px-3 py-1.5 text-xs text-muted-foreground">
            <span>کد پیگیری خطا:</span>
            <span dir="ltr" className="font-mono font-bold text-foreground">
              {referenceId}
            </span>
          </p>
        ) : null}

        {/* Primary / Secondary Actions */}
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {actions}
        </div>

        {/* Optional Quick Links */}
        {quickLinks ? (
          <div className="mt-7 border-t border-border pt-5">{quickLinks}</div>
        ) : null}
      </main>

      <p className="mt-7 text-center text-xs text-muted-foreground">
        کلینیک تخصصی {SITE_INFO.doctorName} — {SITE_INFO.specialty}
      </p>
    </div>
  );
}
