export interface SiteNavItem {
  label: string;
  href: string;
}

export type ContactChannelKind = "telegram" | "bale" | "instagram" | "phone";

export interface ContactChannel {
  id: ContactChannelKind;
  label: string;
  href: string;
  external?: boolean;
}

export const SITE_INFO = {
  doctorName: "دکتر معتقدی",
  specialty: "جراحی زیبایی و ترمیمی بینی (رینوپلاستی)",
  city: "تهران",
  address: "تهران، منطقه ۱ (نشانی دقیق مطب پس از اتصال پنل کلینیک تکمیل می‌شود)",
  phone: "۰۲۱-۰۰۰۰۰۰۰۰",
  hours: "شنبه تا چهارشنبه • ۱۰:۰۰ تا ۱۹:۰۰",
};

export const SITE_NAV_ITEMS: SiteNavItem[] = [
  { label: "سبک‌های جراحی", href: "/#services" },
  { label: "درباره دکتر معتقدی", href: "/#about" },
  { label: "مراحل عمل", href: "/#process" },
  { label: "قبل و بعد عمل", href: "/care-guide" },
  { label: "سوالات متداول", href: "/#faq" },
  { label: "تماس و نوبت‌دهی", href: "/#contact" },
];

export const FLOATING_CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: "telegram",
    label: "تلگرام",
    href: "https://t.me/dr_motaghedi",
    external: true,
  },
  {
    id: "bale",
    label: "بله",
    href: "https://ble.ir/dr_motaghedi",
    external: true,
  },
  {
    id: "instagram",
    label: "اینستاگرام",
    href: "https://instagram.com/dr_motaghedi",
    external: true,
  },
  {
    id: "phone",
    label: "تلفن منشی مطب",
    href: "tel:+982100000000",
    external: false,
  },
];
