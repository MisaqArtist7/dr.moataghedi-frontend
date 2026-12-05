import { z } from "zod";

export const supportQuestionSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(3, "عنوان سوال باید حداقل ۳ حرف باشد.")
    .max(120, "عنوان سوال نمی‌تواند بیشتر از ۱۲۰ حرف باشد."),
  question: z
    .string()
    .trim()
    .min(10, "لطفاً سوال خود را با جزئیات بیشتری (حداقل ۱۰ حرف) بنویسید.")
    .max(2000, "متن سوال نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد."),
});

export const supportReplySchema = z.object({
  answer: z
    .string()
    .trim()
    .min(5, "متن پاسخ باید حداقل ۵ حرف باشد.")
    .max(3000, "متن پاسخ نمی‌تواند بیشتر از ۳۰۰۰ کاراکتر باشد."),
});
