"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CustomSelectOption<T extends string = string> {
  value: T;
  label: string;
  group?: string;
  dotClassName?: string;
}

interface CustomSelectProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: CustomSelectOption<T>[];
  placeholder?: string;
  ariaLabel?: string;
  id?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  maxVisibleOptions?: number;
}

function normalizeSearchText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ");
}

const SIZE_CLASSES = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-3.5 text-xs",
  lg: "h-11 px-3.5 text-sm",
} as const;

export function CustomSelect<T extends string = string>({
  value,
  onChange,
  options,
  placeholder = "انتخاب کنید...",
  ariaLabel,
  id,
  disabled = false,
  size = "md",
  className,
  triggerClassName,
  menuClassName,
  searchable = false,
  searchPlaceholder = "جستجو...",
  emptyText = "موردی یافت نشد.",
  maxVisibleOptions = 100,
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const filteredOptions = useMemo(() => {
    if (!searchable) return options;
    const normalizedQuery = normalizeSearchText(query);
    if (!normalizedQuery) {
      return options.slice(0, maxVisibleOptions);
    }

    const startsWithMatches: CustomSelectOption<T>[] = [];
    const containsMatches: CustomSelectOption<T>[] = [];

    for (const opt of options) {
      const normalizedLabel = normalizeSearchText(opt.label);
      const normalizedGroup = opt.group ? normalizeSearchText(opt.group) : "";
      if (normalizedLabel.startsWith(normalizedQuery)) {
        startsWithMatches.push(opt);
      } else if (
        normalizedLabel.includes(normalizedQuery) ||
        normalizedGroup.includes(normalizedQuery)
      ) {
        containsMatches.push(opt);
      }
    }

    return [...startsWithMatches, ...containsMatches].slice(
      0,
      maxVisibleOptions
    );
  }, [options, searchable, query, maxVisibleOptions]);

  useEffect(() => {
    if (!open) return;

    if (searchable) {
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }

    function handleClickOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, searchable]);

  return (
    <div ref={rootRef} className={cn("relative inline-block", className)}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() =>
          setOpen((prev) => {
            if (prev) setQuery("");
            return !prev;
          })
        }
        className={cn(
          "inline-flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border bg-card font-semibold text-foreground shadow-xs outline-none transition-all duration-150 hover:border-brand/50 disabled:cursor-not-allowed disabled:opacity-50",
          open ? "border-brand ring-3 ring-brand/15" : "border-border",
          SIZE_CLASSES[size],
          triggerClassName
        )}
      >
        <span
          className={cn(
            "inline-flex min-w-0 items-center gap-2 truncate text-right",
            !selectedOption && "font-normal text-muted-foreground"
          )}
        >
          {selectedOption?.dotClassName ? (
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 rounded-full",
                selectedOption.dotClassName
              )}
            />
          ) : null}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-current opacity-75 transition-transform duration-200",
            open && "rotate-180 opacity-100"
          )}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className={cn(
            "absolute left-0 top-full z-50 mt-2 min-w-full overflow-hidden rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl shadow-primary/12",
            menuClassName
          )}
        >
          {searchable ? (
            <div className="mb-1.5 border-b border-border/80 pb-1.5">
              <div className="relative flex items-center">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 size-3.5 text-muted-foreground"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="h-9 w-full rounded-xl border border-input bg-background/80 pr-8 pl-2.5 text-xs text-foreground outline-none transition-colors focus:border-brand focus:bg-card"
                />
              </div>
            </div>
          ) : null}

          <div className="max-h-64 space-y-0.5 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                {emptyText}
              </div>
            ) : (
              filteredOptions.map((option, index) => {
                const isSelected = option.value === value;
                const prevGroup =
                  index > 0 ? filteredOptions[index - 1]?.group : undefined;
                const showGroupHeader =
                  Boolean(option.group) && option.group !== prevGroup;

                return (
                  <div key={`${option.group ?? "ungrouped"}-${option.value || "__empty__"}-${option.label}`}>
                    {showGroupHeader ? (
                      <div className="sticky top-0 z-10 mt-1.5 rounded-lg bg-muted/90 px-3 py-1.5 text-[11px] font-extrabold text-primary backdrop-blur-xs first:mt-0">
                        استان {option.group}
                      </div>
                    ) : null}
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(option.value);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl py-2 text-right text-xs transition-colors",
                        option.group ? "pr-5 pl-3" : "px-3",
                        isSelected
                          ? "bg-brand-soft font-bold text-primary"
                          : "font-medium text-foreground/85 hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <span className="inline-flex min-w-0 items-center gap-2 truncate">
                        {option.dotClassName ? (
                          <span
                            aria-hidden="true"
                            className={cn(
                              "size-2 shrink-0 rounded-full",
                              option.dotClassName
                            )}
                          />
                        ) : null}
                        <span className="truncate">
                          {option.group ? `- ${option.label}` : option.label}
                        </span>
                      </span>
                      {isSelected ? (
                        <Check
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-brand"
                        />
                      ) : null}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
