"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CustomSelectOption<T extends string = string> {
  value: T;
  label: string;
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
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative inline-block", className)}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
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
          <div className="max-h-60 space-y-0.5 overflow-y-auto">
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value || "__empty__"}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-right text-xs transition-colors",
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
                    <span className="truncate">{option.label}</span>
                  </span>
                  {isSelected ? (
                    <Check
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-brand"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
