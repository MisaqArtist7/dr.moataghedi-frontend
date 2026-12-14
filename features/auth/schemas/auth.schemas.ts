import { z } from "zod";

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1, "وارد کردن نام کاربری الزامی است."),
  password: z.string().min(1, "وارد کردن رمز عبور الزامی است."),
});

export const completeProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "نام و نام خانوادگی باید حداقل ۲ حرف باشد.")
    .max(150, "نام و نام خانوادگی نمی‌تواند بیشتر از ۱۵۰ حرف باشد."),
});
