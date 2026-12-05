import { z } from "zod";

export const createTicketSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(3, "عنوان تیکت باید حداقل ۳ حرف باشد.")
    .max(150, "عنوان تیکت نمی‌تواند بیشتر از ۱۵۰ حرف باشد."),
  message: z
    .string()
    .trim()
    .min(5, "لطفاً متن پیام خود را حداقل با ۵ حرف بنویسید.")
    .max(3000, "متن پیام نمی‌تواند بیشتر از ۳۰۰۰ کاراکتر باشد."),
});

export const ticketMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, "متن پیام باید حداقل ۲ حرف باشد.")
    .max(3000, "متن پیام نمی‌تواند بیشتر از ۳۰۰۰ کاراکتر باشد."),
});
