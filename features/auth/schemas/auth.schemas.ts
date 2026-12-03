import { z } from "zod";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Converts Persian/Arabic numerals to ASCII digits and strips spaces/hyphens. */
export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[\s-]/g, "");
}

const iranPhoneSchema = z
  .string()
  .trim()
  .transform(normalizeDigits)
  .refine((val) => /^09\d{9}$/.test(val), {
    message: "شماره موبایل معتبر وارد کنید (مثال: 09123456789)",
  });

export const loginSchema = z.object({
  phone: iranPhoneSchema,
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "نام و نام خانوادگی حداقل باید ۳ کاراکتر باشد")
    .max(80, "نام و نام خانوادگی بیش از حد طولانی است"),
  phone: iranPhoneSchema,
  nationalCode: z
    .string()
    .trim()
    .transform(normalizeDigits)
    .refine((val) => val === "" || /^\d{10}$/.test(val), {
      message: "کد ملی باید ۱۰ رقم عددی باشد",
    })
    .optional(),
});

export const otpSchema = z.object({
  code: z
    .string()
    .trim()
    .transform(normalizeDigits)
    .refine((val) => /^\d{6}$/.test(val), {
      message: "کد تایید ۶ رقمی را به‌صورت کامل وارد کنید",
    }),
});

export type LoginFormValues = z.input<typeof loginSchema>;
export type RegisterFormValues = z.input<typeof registerSchema>;
export type OtpFormValues = z.input<typeof otpSchema>;
