import { z } from "zod";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/\s+/g, "")
    .trim();
}

export const iranPhoneSchema = z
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
  );

export const loginSchema = z.object({
  phone: iranPhoneSchema,
});

export const registerSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "نام باید حداقل ۲ حرف باشد.")
    .max(50, "نام نمی‌تواند بیشتر از ۵۰ حرف باشد."),
  lastName: z
    .string()
    .trim()
    .min(2, "نام خانوادگی باید حداقل ۲ حرف باشد.")
    .max(50, "نام خانوادگی نمی‌تواند بیشتر از ۵۰ حرف باشد."),
  phone: iranPhoneSchema,
});

export const verifyOtpSchema = z.object({
  code: z
    .string()
    .transform(normalizeDigits)
    .pipe(
      z
        .string()
        .regex(/^\d{6}$/, "کد تایید باید دقیقاً ۶ رقم باشد.")
    ),
});
