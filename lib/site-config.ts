export type SiteNavIcon = "home" | "about" | "process" | "gallery" | "faq";

export interface SiteNavItem {
  label: string;
  href: string;
  icon: SiteNavIcon;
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
  { label: "صفحه اصلی", href: "/", icon: "home" },
  { label: "درباره دکتر معتقدی", href: "/#about", icon: "about" },
  { label: "مراحل عمل", href: "/#process", icon: "process" },
  { label: "گالری", href: "/gallery", icon: "gallery" },
  { label: "سوالات متداول", href: "/care-guide", icon: "faq" },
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
