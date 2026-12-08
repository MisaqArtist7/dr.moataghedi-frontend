"use client";

import { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================================
// Exact Jalali (Shamsi) <-> Gregorian Conversion (Borkowski algorithm)
// ============================================================================

const JALALI_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

// Iranian week: Saturday (0) -> Friday (6)
const WEEKDAY_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;

function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - div(a, b) * b;
}

function gregorianToJulianDay(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function julianDayToGregorian(jdn: number): {
  gy: number;
  gm: number;
  gd: number;
} {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function jalCal(jy: number): { leap: number; gy: number; march: number } {
  const breaks = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
    2192, 2262, 2324, 2394, 2456, 3178,
  ];
  const gy = jy + 621;
  let leapJ = -14;
  let jp = breaks[0];
  let jump = 0;

  for (let i = 1; i < breaks.length; i += 1) {
    const jm = breaks[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

function isJalaliLeapYear(jy: number): boolean {
  return jalCal(jy).leap === 0;
}

function jalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeapYear(jy) ? 30 : 29;
}

function jalaliToJulianDay(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return (
    gregorianToJulianDay(r.gy, 3, r.march) +
    (jm - 1) * 31 -
    div(jm, 7) * (jm - 7) +
    jd -
    1
  );
}

function julianDayToJalali(jdn: number): {
  jy: number;
  jm: number;
  jd: number;
} {
  const gy = julianDayToGregorian(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = gregorianToJulianDay(gy, 3, r.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

function gregorianToJalali(gy: number, gm: number, gd: number) {
  return julianDayToJalali(gregorianToJulianDay(gy, gm, gd));
}

function jalaliToGregorian(jy: number, jm: number, jd: number) {
  return julianDayToGregorian(jalaliToJulianDay(jy, jm, jd));
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatDateTimeValue(
  gy: number,
  gm: number,
  gd: number,
  hour: number,
  minute: number
): string {
  return `${gy}-${pad2(gm)}-${pad2(gd)}T${pad2(hour)}:${pad2(minute)}`;
}

function parseDateTimeValue(value: string): {
  gy: number;
  gm: number;
  gd: number;
  hour: number;
  minute: number;
} {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (match) {
    return {
      gy: Number(match[1]),
      gm: Number(match[2]),
      gd: Number(match[3]),
      hour: Number(match[4]),
      minute: Number(match[5]),
    };
  }
  const now = new Date();
  return {
    gy: now.getFullYear(),
    gm: now.getMonth() + 1,
    gd: now.getDate(),
    hour: 16,
    minute: 0,
  };
}

const QUICK_TIMES = [
  { hour: 10, minute: 0, label: "۱۰:۰۰" },
  { hour: 12, minute: 0, label: "۱۲:۰۰" },
  { hour: 16, minute: 0, label: "۱۶:۰۰" },
  { hour: 17, minute: 30, label: "۱۷:۳۰" },
  { hour: 19, minute: 0, label: "۱۹:۰۰" },
] as const;

const HOURS = Array.from({ length: 15 }, (_, i) => i + 8); // 08..22
const MINUTES = [0, 15, 30, 45];

export function getDefaultThursdayValue(): string {
  const now = new Date();
  // JS getDay(): 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  let daysUntilThursday = (4 - now.getDay() + 7) % 7;
  // If today is Thursday and past clinic hours (13:00), default to next week's Thursday
  if (daysUntilThursday === 0 && now.getHours() >= 13) {
    daysUntilThursday = 7;
  }
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + daysUntilThursday
  );
  return formatDateTimeValue(
    target.getFullYear(),
    target.getMonth() + 1,
    target.getDate(),
    12,
    0
  );
}

interface PersianDateTimePickerProps {
  value: string; // YYYY-MM-DDTHH:mm (Gregorian local value)
  onChange: (nextValue: string) => void;
  dateOnly?: boolean;
}

export function PersianDateTimePicker({
  value,
  onChange,
  dateOnly = false,
}: PersianDateTimePickerProps) {
  const parsed = useMemo(() => parseDateTimeValue(value), [value]);
  const selectedJ = useMemo(
    () => gregorianToJalali(parsed.gy, parsed.gm, parsed.gd),
    [parsed.gy, parsed.gm, parsed.gd]
  );

  const todayJ = useMemo(() => {
    const now = new Date();
    return gregorianToJalali(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate()
    );
  }, []);

  const [viewYear, setViewYear] = useState(selectedJ.jy);
  const [viewMonth, setViewMonth] = useState(selectedJ.jm);

  const daysInMonth = jalaliMonthLength(viewYear, viewMonth);

  // Determine weekday of the 1st of the viewed Jalali month (0 = Saturday .. 6 = Friday)
  const firstDayOffset = useMemo(() => {
    const g = jalaliToGregorian(viewYear, viewMonth, 1);
    const jsDay = new Date(g.gy, g.gm - 1, g.gd).getDay(); // 0=Sun..6=Sat
    return (jsDay + 1) % 7; // 0=Sat, 1=Sun, ..., 6=Fri
  }, [viewYear, viewMonth]);

  const formattedSelectedPreview = useMemo(() => {
    const d = new Date(
      parsed.gy,
      parsed.gm - 1,
      parsed.gd,
      parsed.hour,
      parsed.minute
    );
    try {
      return new Intl.DateTimeFormat("fa-IR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        ...(dateOnly ? {} : { hour: "2-digit", minute: "2-digit" }),
      }).format(d);
    } catch {
      return dateOnly
        ? `${selectedJ.jd} ${JALALI_MONTHS[selectedJ.jm - 1]} ${selectedJ.jy}`
        : `${selectedJ.jd} ${JALALI_MONTHS[selectedJ.jm - 1]} ${selectedJ.jy} — ${pad2(parsed.hour)}:${pad2(parsed.minute)}`;
    }
  }, [parsed, selectedJ, dateOnly]);

  function selectJalaliDay(jy: number, jm: number, jd: number) {
    const g = jalaliToGregorian(jy, jm, jd);
    onChange(
      formatDateTimeValue(
        g.gy,
        g.gm,
        g.gd,
        dateOnly ? 12 : parsed.hour,
        dateOnly ? 0 : parsed.minute
      )
    );
  }

  function selectTime(hour: number, minute: number) {
    onChange(
      formatDateTimeValue(parsed.gy, parsed.gm, parsed.gd, hour, minute)
    );
  }

  function goToOffsetDays(offsetDays: number) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const j = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    setViewYear(j.jy);
    setViewMonth(j.jm);
    onChange(
      formatDateTimeValue(
        d.getFullYear(),
        d.getMonth() + 1,
        d.getDate(),
        parsed.hour,
        parsed.minute
      )
    );
  }

  function prevMonth() {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-background/70 p-3.5">
      {/* Selected Date Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand/25 bg-brand-soft/60 px-3 py-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-extrabold text-primary">
          <Calendar className="size-4 text-brand" />
          <span>{formattedSelectedPreview}</span>
        </span>
        <span className="rounded-lg bg-brand/15 px-2 py-0.5 text-[11px] font-bold text-brand">
          روزهای پنج‌شنبه
        </span>
      </div>

      {/* Jalali Calendar Header */}
      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          onClick={prevMonth}
          aria-label="ماه قبل"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-brand/50 hover:text-brand"
        >
          <ChevronRight className="size-4" />
        </button>

        <span className="text-sm font-extrabold text-foreground">
          {JALALI_MONTHS[viewMonth - 1]} {viewYear.toLocaleString("fa-IR", { useGrouping: false })}
        </span>

        <button
          type="button"
          onClick={nextMonth}
          aria-label="ماه بعد"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-brand/50 hover:text-brand"
        >
          <ChevronLeft className="size-4" />
        </button>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-muted-foreground">
        {WEEKDAY_SHORT.map((day, idx) => (
          <div
            key={day}
            className={cn("py-1", idx === 6 && "text-rose-500")}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDayOffset }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const isSelected =
            selectedJ.jy === viewYear &&
            selectedJ.jm === viewMonth &&
            selectedJ.jd === day;
          const isToday =
            todayJ.jy === viewYear &&
            todayJ.jm === viewMonth &&
            todayJ.jd === day;
          const weekdayIdx = (firstDayOffset + day - 1) % 7;
          const isThursday = weekdayIdx === 5;
          const isFriday = weekdayIdx === 6;
          const isPast =
            viewYear < todayJ.jy ||
            (viewYear === todayJ.jy && viewMonth < todayJ.jm) ||
            (viewYear === todayJ.jy &&
              viewMonth === todayJ.jm &&
              day < todayJ.jd);
          const isUpcomingThursday = isThursday && !isPast;

          return (
            <button
              key={day}
              type="button"
              onClick={() => selectJalaliDay(viewYear, viewMonth, day)}
              className={cn(
                "relative flex h-9 cursor-pointer items-center justify-center rounded-xl text-xs font-bold transition-all",
                isSelected
                  ? "bg-brand text-brand-foreground shadow-sm"
                  : isToday
                    ? "border border-emerald-400 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-400/35 hover:bg-emerald-100"
                    : isUpcomingThursday
                      ? "border border-brand/40 bg-brand/10 text-brand hover:bg-brand/20"
                      : isPast
                        ? "text-muted-foreground/45 hover:bg-secondary/60"
                        : isFriday
                          ? "text-rose-500 hover:bg-rose-50"
                          : "text-foreground hover:bg-secondary"
              )}
            >
              {isToday && !isSelected ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1 top-1 flex size-2"
                >
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
              ) : null}
              <span>{day.toLocaleString("fa-IR")}</span>
            </button>
          );
        })}
      </div>

      {/* Time Picker Row */}
      {!dateOnly ? (
        <div className="space-y-2 border-t border-border/80 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
              <Clock className="size-3.5 text-brand" />
              <span>ساعت حضور / ویزیت</span>
            </span>

            <div className="flex items-center gap-1.5" dir="ltr">
              <select
                aria-label="ساعت"
                value={parsed.hour}
                onChange={(e) =>
                  selectTime(Number(e.target.value), parsed.minute)
                }
                className="h-8 cursor-pointer rounded-lg border border-border bg-card px-2 text-xs font-bold text-foreground outline-none focus:border-brand"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {pad2(h)}
                  </option>
                ))}
              </select>
              <span className="text-xs font-bold text-muted-foreground">:</span>
              <select
                aria-label="دقیقه"
                value={
                  MINUTES.includes(parsed.minute)
                    ? parsed.minute
                    : Math.floor(parsed.minute / 15) * 15
                }
                onChange={(e) =>
                  selectTime(parsed.hour, Number(e.target.value))
                }
                className="h-8 cursor-pointer rounded-lg border border-border bg-card px-2 text-xs font-bold text-foreground outline-none focus:border-brand"
              >
                {MINUTES.map((m) => (
                  <option key={m} value={m}>
                    {pad2(m)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Time Chips */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TIMES.map((preset) => {
              const active =
                parsed.hour === preset.hour && parsed.minute === preset.minute;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => selectTime(preset.hour, preset.minute)}
                  className={cn(
                    "cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors",
                    active
                      ? "border-brand bg-brand text-brand-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-brand/50 hover:text-foreground"
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
