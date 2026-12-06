import { z } from "zod";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/\s+/g, "")
    .trim();
}

export const consultationFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "نام و نام خانوادگی باید حداقل ۲ حرف باشد.")
    .max(150, "نام و نام خانوادگی نمی‌تواند بیشتر از ۱۵۰ حرف باشد."),
  phone: z
    .string()
    .transform(normalizeDigits)
    .pipe(
      z
        .string()
        .min(1, "وارد کردن شماره موبایل الزامی است.")
        .regex(
          /^09\d{9}$/,
          "شماره موبایل معتبر نیست (مثال: 09123456789)."
        )
    ),
  age: z
    .string()
    .trim()
    .optional()
    .transform((val) => {
      if (!val) return undefined;
      const n = Number(normalizeDigits(val));
      return Number.isNaN(n) ? NaN : n;
    })
    .refine(
      (val) => val === undefined || (Number.isInteger(val) && val >= 14 && val <= 90),
      "سن باید عددی بین ۱۴ تا ۹۰ باشد."
    ),
  city: z
    .string()
    .trim()
    .min(1, "انتخاب شهر محل سکونت الزامی است.")
    .max(80, "نام شهر طولانی است."),
  type: z.enum(["IN_PERSON", "ONLINE"]),
  noseType: z.enum(["BONY", "FLESHY", "COMBINATION", ""]).optional(),
  hasPreviousSurgery: z.boolean(),
  hasBreathingIssue: z.boolean(),
  patientNote: z
    .string()
    .trim()
    .max(2000, "توضیحات نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد.")
    .optional(),
});

export const trackConsultationSchema = z.object({
  trackingCode: z
    .string()
    .trim()
    .min(4, "کد پیگیری معتبر وارد کنید (مثال: DR-482913).")
    .max(30, "کد پیگیری معتبر نیست."),
});
