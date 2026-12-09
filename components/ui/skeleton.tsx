import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("skeleton-shimmer rounded-xl", className)}
    />
  );
}

export function ListRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="در حال بارگذاری..."
      className="space-y-3"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-border/70 bg-background/50 p-4 sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <Skeleton className="size-10 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-4 w-36 rounded-lg" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-3.5 w-3/4 max-w-md rounded-lg" />
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Skeleton className="h-9 w-24 rounded-xl" />
            <Skeleton className="h-9 w-20 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({
  count = 6,
  columnsClass = "sm:grid-cols-2 lg:grid-cols-3",
}: {
  count?: number;
  columnsClass?: string;
}) {
  return (
    <div
      role="status"
      aria-label="در حال بارگذاری..."
      className={cn("grid gap-5", columnsClass)}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-border/70 bg-card"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-3 p-4">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
            <Skeleton className="h-4 w-4/5 rounded-lg" />
            <Skeleton className="h-3.5 w-full rounded-lg" />
            <div className="flex items-center justify-between border-t border-border/60 pt-3">
              <Skeleton className="h-7 w-16 rounded-lg" />
              <div className="flex gap-1.5">
                <Skeleton className="h-7 w-16 rounded-lg" />
                <Skeleton className="h-7 w-14 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function OverviewPreviewSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="در حال بارگذاری..."
      className="space-y-2.5"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/50 p-3.5"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-44 rounded-lg" />
            <Skeleton className="h-3 w-3/4 rounded-lg" />
          </div>
          <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function PageLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-label="در حال بارگذاری صفحه..."
      className="mx-auto w-full max-w-6xl space-y-6 px-5 py-10 sm:px-6 lg:px-8"
    >
      <Skeleton className="h-28 w-full rounded-3xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-36 rounded-3xl" />
        <Skeleton className="h-36 rounded-3xl" />
        <Skeleton className="h-36 rounded-3xl" />
      </div>
      <div className="rounded-3xl border border-border bg-card p-6">
        <ListRowSkeleton count={4} />
      </div>
    </div>
  );
}
