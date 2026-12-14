"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, LayoutDashboard, Loader2, ShieldAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/api.types";
import { useAuth } from "../context/AuthContext";
import {
  getPanelLabelForRole,
  getPanelRouteForRole,
  ROLE_LABELS,
} from "../utils/role.utils";
import { AdminLoginForm } from "./AdminLoginForm";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  /**
   * When true, authenticated users with a different role are automatically
   * redirected to their own panel instead of seeing a 403 Forbidden card.
   */
  redirectWrongRole?: boolean;
  children: React.ReactNode;
}

export function RoleGuard({
  allowedRoles,
  redirectWrongRole = false,
  children,
}: RoleGuardProps) {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const isAllowed = Boolean(user && allowedRoles.includes(user.role));
  const isAdminRoute = allowedRoles.includes("SUPER_ADMIN");

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      if (!isAdminRoute) {
        router.replace("/");
      }
      return;
    }
    if (!isAllowed && redirectWrongRole) {
      router.replace(getPanelRouteForRole(user.role));
    }
  }, [isLoading, user, isAllowed, isAdminRoute, redirectWrongRole, router]);

  if (isLoading) {
    return (
      <div className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-5">
        <div className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground">
          <Loader2 className="size-5 animate-spin text-brand" />
          <span>در حال بررسی سطح دسترسی...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    if (isAdminRoute) {
      return <AdminLoginForm />;
    }
    return null;
  }

  if (!isAllowed && redirectWrongRole) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-5">
        <div className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground">
          <Loader2 className="size-5 animate-spin text-brand" />
          <span>در حال انتقال...</span>
        </div>
      </div>
    );
  }

  if (!isAllowed) {
    const ownPanelRoute = getPanelRouteForRole(user.role);
    const ownPanelLabel = getPanelLabelForRole(user.role);

    return (
      <div className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center px-5 py-16">
        <div className="w-full rounded-3xl border border-border bg-card p-8 text-center shadow-xl shadow-primary/8">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="size-8" />
          </div>
          <p
            dir="ltr"
            className="mt-4 font-mono text-4xl font-black text-primary"
          >
            403
          </p>
          <h1 className="mt-2 text-xl font-extrabold text-foreground">
            شما دسترسی لازم برای این بخش را ندارید
          </h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            حساب فعلی شما با نقش{" "}
            <strong className="font-bold text-foreground">
              {ROLE_LABELS[user.role]}
            </strong>{" "}
            وارد شده است و مجاز به مشاهده این پنل نیست.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={ownPanelRoute}
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "h-11 rounded-xl px-5 text-sm font-semibold"
              )}
            >
              <LayoutDashboard className="size-4" />
              <span>رفتن به {ownPanelLabel}</span>
            </Link>
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-xl border-border bg-card px-5 text-sm font-semibold text-foreground"
              )}
            >
              <Home className="size-4 text-brand" />
              <span>صفحه اصلی</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
