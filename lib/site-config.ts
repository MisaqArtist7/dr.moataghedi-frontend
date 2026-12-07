export type SiteNavIcon =
  | "home"
  | "about"
  | "process"
  | "gallery"
  | "faq"
  | "contact";

export interface SiteNavItem {
  label: string;
  href: string;
  icon: SiteNavIcon;
}

export type ContactChannelKind = "bale" | "instagram" | "phone";

export interface ContactChannel {
  id: ContactChannelKind;
  label: string;
  href: string;
  external?: boolean;
}

export interface ScheduleDay {
  day: string;
  hours: string;
}

const CLINIC_COORDS = {
  lat: 35.76841066284539,
  lng: 51.415916279381264,
};

export interface ClinicPhone {
  label: string;
  display: string;
  href: string;
}

export const CLINIC_PHONES: ClinicPhone[] = [
  {
    label: "تلفن ثابت مطب",
    display: "۰۲۱-۸۸۶۶۱۸۱۸",
    href: "tel:+982188661818",
  },
  {
    label: "پشتیبانی و نوبت‌دهی ۱",
    display: "۰۹۹۱۹۳۹۳۸۰۰",
    href: "tel:+989919393800",
  },
  {
    label: "پشتیبانی و نوبت‌دهی ۲",
    display: "۰۹۹۱۹۳۹۳۹۰۰",
    href: "tel:+989919393900",
  },
];

export const SITE_INFO = {
  doctorName: "دکتر بابک معتقدی",
  shortName: "دکتر معتقدی",
  specialty: "فوق تخصص جراحی پلاستیک، ترمیمی و سوختگی",
  focus: "جراحی زیبایی و ترمیمی بینی (تمرکز ویژه بر بینی‌های گوشتی و استخوانی)",
  city: "تهران",
  address:
    "تهران، خیابان ظفر، بزرگراه مدرس، خیابان دستگردی، پلاک ۳۵۴، ساختمان پزشکان",
  phone: "۰۲۱-۸۸۶۶۱۸۱۸",
  hours: "شنبه تا پنجشنبه • ۱۷:۰۰ تا ۲۱:۰۰",
  coordinates: CLINIC_COORDS,
  mapEmbedUrl: `https://maps.google.com/maps?q=${CLINIC_COORDS.lat},${CLINIC_COORDS.lng}&z=16&hl=fa&output=embed`,
  googleMapsUrl: `https://www.google.com/maps/dir/?api=1&destination=${CLINIC_COORDS.lat},${CLINIC_COORDS.lng}`,
  neshanUrl: `https://neshan.org/maps/routing/car/destination/${CLINIC_COORDS.lat},${CLINIC_COORDS.lng}`,
  baladUrl: `https://balad.ir/location?latitude=${CLINIC_COORDS.lat}&longitude=${CLINIC_COORDS.lng}&zoom=16.5`,
};

export const CLINIC_SCHEDULE: ScheduleDay[] = [
  { day: "شنبه", hours: "۱۷:۰۰ تا ۲۱:۰۰" },
  { day: "یکشنبه", hours: "۱۷:۰۰ تا ۲۱:۰۰" },
  { day: "دوشنبه", hours: "۱۷:۰۰ تا ۲۱:۰۰" },
  { day: "سه‌شنبه", hours: "۱۷:۰۰ تا ۲۱:۰۰" },
  { day: "چهارشنبه", hours: "۱۷:۰۰ تا ۲۱:۰۰" },
  { day: "پنجشنبه", hours: "۱۷:۰۰ تا ۲۱:۰۰" },
];

export const SITE_NAV_ITEMS: SiteNavItem[] = [
  { label: "صفحه اصلی", href: "/", icon: "home" },
  { label: "درباره دکتر معتقدی", href: "/about", icon: "about" },
  { label: "مراحل عمل", href: "/process", icon: "process" },
  { label: "گالری", href: "/gallery", icon: "gallery" },
  { label: "سوالات متداول", href: "/care-guide", icon: "faq" },
  { label: "تماس با ما", href: "/#contact", icon: "contact" },
];

export const FLOATING_CONTACT_CHANNELS: ContactChannel[] = [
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
    href: "tel:+989919393800",
    external: false,
  },
];
