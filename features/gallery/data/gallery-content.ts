import type {
  GalleryCaseItem,
  GalleryCategoryOption,
} from "../types/gallery.types";

export const GALLERY_CATEGORIES: GalleryCategoryOption[] = [
  { id: "all", label: "همه نمونه‌ها" },
  { id: "natural", label: "بینی طبیعی" },
  { id: "semi-fantasy", label: "نیمه‌فانتزی" },
  { id: "revision", label: "ترمیمی" },
  { id: "septorhinoplasty", label: "سپتورینوپلاستی" },
];

export const GALLERY_CASES: GalleryCaseItem[] = [
  {
    id: "case-1",
    title: "رینوپلاستی طبیعی — اصلاح قوز و افتادگی نوک بینی",
    category: "natural",
    categoryLabel: "بینی طبیعی",
    noseType: "بینی استخوانی",
    postOpTime: "۸ ماه پس از عمل",
    summary:
      "اصلاح قوز استخوانی و ایجاد زاویه طبیعی نوک بینی متناسب با فرم پیشانی و چانه، با حفظ کامل عملکرد تنفسی.",
  },
  {
    id: "case-2",
    title: "رینوپلاستی طبیعی — تقویت ساختار بینی گوشتی",
    category: "natural",
    categoryLabel: "بینی طبیعی",
    noseType: "بینی گوشتی",
    postOpTime: "۱ سال پس از عمل",
    summary:
      "فرم‌دهی ظریف و تقویت پایه‌های غضروفی برای جلوگیری از افتادگی نوک بینی و دستیابی به نتیجه‌ای ماندگار و طبیعی.",
  },
  {
    id: "case-3",
    title: "جراحی بینی نیمه‌فانتزی با قوس ملایم",
    category: "semi-fantasy",
    categoryLabel: "نیمه‌فانتزی",
    noseType: "بینی استخوانی",
    postOpTime: "۶ ماه پس از عمل",
    summary:
      "ایجاد قوس بسیار ظریف و تناسب دقیق در نمای نیم‌رخ و تمام‌رخ با رعایت کامل استانداردهای راه هوایی.",
  },
  {
    id: "case-4",
    title: "جراحی ترمیمی — بازسازی تیغه و اصلاح عدم تقارن",
    category: "revision",
    categoryLabel: "ترمیمی",
    noseType: "بینی ترمیمی",
    postOpTime: "۱۰ ماه پس از عمل",
    summary:
      "بازسازی ساختار غضروفی، رفع فرورفتگی دیواره جانبی و بهبود هم‌زمان تنفس پس از جراحی قبلی.",
  },
  {
    id: "case-5",
    title: "سپتورینوپلاستی — رفع انحراف شدید و اصلاح فرم",
    category: "septorhinoplasty",
    categoryLabel: "سپتورینوپلاستی",
    noseType: "بینی استخوانی با انحراف",
    postOpTime: "۹ ماه پس از عمل",
    summary:
      "اصلاح کامل کجی محور بینی و انحراف تیغه داخلی همراه با فرم‌دهی طبیعی و بهبود چشمگیر کیفیت تنفس.",
  },
  {
    id: "case-6",
    title: "جراحی بینی نیمه‌فانتزی با پوست متوسط",
    category: "semi-fantasy",
    categoryLabel: "نیمه‌فانتزی",
    noseType: "بینی ترکیبی",
    postOpTime: "۷ ماه پس از عمل",
    summary:
      "ظرافت کنترل‌شده در نوک بینی و جمع‌کردن پره‌ها با حفظ ظاهر طبیعی در نمای روبه‌رو.",
  },
];
