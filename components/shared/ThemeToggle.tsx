"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_STORAGE_KEY = "dr_moataghedi_theme";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const currentlyDark = document.documentElement.classList.contains("dark");
    // Sync initial icon state once on client mount to avoid SSR hydration mismatch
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
      onClick={toggleTheme}
      aria-label={isDark ? "تغییر به حالت روشن" : "تغییر به حالت تاریک"}
      title={isDark ? "حالت روشن" : "حالت تاریک"}
      className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-xs transition-colors hover:border-brand/50 hover:text-brand"
    >
      {mounted ? (
        isDark ? (
          <Sun className="size-4.5 text-brand" />
        ) : (
          <Moon className="size-4.5" />
        )
      ) : (
        <Moon className="size-4.5 opacity-60" />
      )}
    </button>
  );
}
