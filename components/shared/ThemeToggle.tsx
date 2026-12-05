"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const THEME_STORAGE_KEY = "dr_moataghedi_theme";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const currentlyDark = document.documentElement.classList.contains("dark");
    // Sync initial toggle state once on client mount to avoid SSR hydration mismatch
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsDark(currentlyDark);
    setMounted(true);
  }, []);

  function toggleTheme() {
    const nextDark = !isDark;
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextDark ? "dark" : "light");
    } catch {
      // ignore storage restrictions
    }
    setIsDark(nextDark);
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={mounted ? isDark : false}
      aria-label={isDark ? "تغییر به حالت روشن" : "تغییر به حالت تاریک"}
      title={isDark ? "حالت روشن" : "حالت تاریک"}
      onClick={toggleTheme}
      dir="ltr"
      className={cn(
        "relative inline-flex h-9 w-16 shrink-0 cursor-pointer items-center rounded-full border p-1 shadow-xs transition-colors duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring",
        mounted && isDark
          ? "border-brand/50 bg-primary/85"
          : "border-border bg-secondary"
      )}
    >
      {/* Background Icons */}
      <span className="flex w-full items-center justify-between px-1.5">
        <Sun
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-opacity duration-200",
            mounted && isDark
              ? "text-primary-foreground/55 opacity-70"
              : "opacity-0"
          )}
        />
        <Moon
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-opacity duration-200",
            mounted && isDark
              ? "opacity-0"
              : "text-muted-foreground opacity-80"
          )}
        />
      </span>

      {/* Sliding Thumb */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-1 flex size-7 items-center justify-center rounded-full shadow-sm transition-transform duration-200 ease-out",
          mounted && isDark
            ? "translate-x-7 bg-brand text-brand-foreground"
            : "translate-x-0 bg-card text-brand"
        )}
      >
        {mounted && isDark ? (
          <Moon className="size-3.5" />
        ) : (
          <Sun className="size-3.5" />
        )}
      </span>
    </button>
  );
}
