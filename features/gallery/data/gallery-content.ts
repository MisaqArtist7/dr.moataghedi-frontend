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
    title: "رینوپلاستی طبیعی — نمای تمام‌رخ و تقارن چهره",
    category: "natural",
    categoryLabel: "بینی طبیعی",
    noseType: "بینی ترکیبی",
    postOpTime: "۸ ماه پس از عمل",
    summary:
      "اصلاح پهنای تیغه و ایجاد تقارن دقیق در نمای روبه‌رو با حفظ کامل هارمونی طبیعی چهره.",
    beforeImage: "/gallery/3.jpeg",
    afterImage: "/gallery/4.jpeg",
  },
  {
    id: "case-2",
    title: "رینوپلاستی طبیعی — اصلاح فرم در نمای سه‌رخ",
    category: "natural",
    categoryLabel: "بینی طبیعی",
    noseType: "بینی استخوانی",
    postOpTime: "۷ ماه پس از عمل",
    summary:
      "برطرف کردن برآمدگی پشت بینی و فرم‌دهی ظریف نوک بینی متناسب با زاویه پیشانی و لب.",
    beforeImage: "/gallery/5.jpeg",
    afterImage: "/gallery/6.jpeg",
  },
  {
    id: "case-3",
    title: "جراحی بینی نیمه‌فانتزی — نمای نیم‌رخ",
    category: "semi-fantasy",
    categoryLabel: "نیمه‌فانتزی",
    noseType: "بینی استخوانی",
    postOpTime: "۶ ماه پس از عمل",
    summary:
      "ایجاد قوس بسیار ملایم و زاویه ظریف نوک بینی در نمای نیم‌رخ همراه با حفظ کامل راه هوایی.",
    beforeImage: "/gallery/8.jpeg",
    afterImage: "/gallery/7.jpeg",
  },
  {
    id: "case-4",
    title: "رینوپلاستی طبیعی — اصلاح قوز و ظرافت تیغه",
    category: "natural",
    categoryLabel: "بینی طبیعی",
    noseType: "بینی استخوانی",
    postOpTime: "۹ ماه پس از عمل",
    summary:
      "اصلاح قوز استخوانی و متعادل‌سازی طول بینی برای رسیدن به نمایی طبیعی و بدون آثار مصنوعی.",
    beforeImage: "/gallery/10.jpeg",
    afterImage: "/gallery/9.jpeg",
  },
  {
    id: "case-5",
    title: "روند بهبودی — از روز برداشتن گچ تا نتیجه نهایی",
    category: "septorhinoplasty",
    categoryLabel: "سپتورینوپلاستی",
    noseType: "بینی طبیعی",
    postOpTime: "مقایسه روند نقاهت",
    summary:
      "نمایش کاهش تدریجی ورم و کبودی از هفته اول پس از برداشتن اسپلینت تا تثبیت فرم طبیعی نهایی.",
    beforeImage: "/gallery/12.jpeg",
    afterImage: "/gallery/11.jpeg",
    beforeLabel: "هفته اول",
    afterLabel: "نتیجه نهایی",
  },
  {
    id: "case-6",
    title: "سپتورینوپلاستی — اصلاح انحراف و کجی محور بینی",
    category: "revision",
    categoryLabel: "ترمیمی",
    noseType: "بینی دارای انحراف",
    postOpTime: "۱ سال پس از عمل",
    summary:
      "صاف‌سازی کامل محور بینی و اصلاح انحراف تیغه همراه با فرم‌دهی طبیعی و بهبود تنفس.",
    combinedImage: "/gallery/1.jpeg",
  },
];
