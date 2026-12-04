"use client";

import Link from "next/link";
import { CalendarCheck2, LogIn, LogOut, UserRound } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/features/auth";
import { cn } from "@/lib/utils";

export function HeaderAuthActions() {
  const { user, isLoading, logout } = useAuth();

  return (
    <div className="hidden items-center gap-2.5 md:flex">
      {!isLoading && user ? (
        <div className="flex items-center gap-2">
          <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-xs font-bold text-primary">
            <UserRound className="size-4 text-brand" />
            <span className="max-w-32 truncate">
              {user.fullName || user.phone}
            </span>
          </span>
          <button
            type="button"
            onClick={() => void logout()}
            title="خروج از حساب کاربری"
            aria-label="خروج از حساب کاربری"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      ) : (
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "h-10 rounded-xl bg-brand px-4 text-sm font-medium text-brand-foreground shadow-xs hover:bg-brand-bright"
          )}
        >
          <LogIn className="size-4" />
          <span>ورود / ثبت‌نام</span>
        </Link>
      )}

      <Link
        href="/consultation"
        className={cn(
          buttonVariants({ variant: "default", size: "lg" }),
          "h-10 rounded-xl px-4 text-sm font-medium shadow-xs"
        )}
      >
        <CalendarCheck2 className="size-4" />
        <span>رزرو مشاوره</span>
      </Link>
    </div>
  );
}
