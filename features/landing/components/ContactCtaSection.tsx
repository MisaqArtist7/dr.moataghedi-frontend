import Image from "next/image";
import Link from "next/link";
import {
  CalendarCheck2,
  CalendarClock,
  Clock,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import { CLINIC_PHONES, CLINIC_SCHEDULE } from "@/lib/site-config";
import { CLINIC_INFO } from "../data/landing-content";

const MAP_APPS = [
  {
    id: "neshan",
    label: "مسیریابی با نشان",
    href: CLINIC_INFO.neshanUrl,
  },
  {
    id: "balad",
    label: "مسیریابی با بلد",
    href: CLINIC_INFO.baladUrl,
  },
  {
    id: "google",
    label: "مسیریابی با گوگل مپ",
    href: CLINIC_INFO.googleMapsUrl,
  },
];

export function ContactCtaSection() {
  return (
    <section id="contact" className="scroll-mt-20 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-6 px-5 sm:px-6 lg:px-8">
        {/* Top Banner: Clinic Info + Doctor Schedule */}
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-10 text-primary-foreground shadow-xl shadow-primary/15 sm:px-10 sm:py-12 lg:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-20 size-80 rounded-full bg-brand-bright/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />

          <div className="relative grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <Image
                src="/logo-white.png"
                alt={`لوگو ${CLINIC_INFO.doctorName}`}
                width={176}
                height={66}
                className="mb-6 h-13 w-auto object-contain"
              />

              <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/10 px-3.5 py-1 text-xs font-medium text-primary-foreground">
                <CalendarClock className="size-3.5 text-brand-bright" />
                <span>آدرس و نوبت‌دهی مطب {CLINIC_INFO.city}</span>
              </span>

              <h2 className="mt-4 text-2xl font-extrabold leading-snug sm:text-3xl">
                مشاوره تخصصی قبل از عمل با {CLINIC_INFO.doctorName}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-primary-foreground/80 sm:text-base">
                برای رزرو نوبت مشاوره حضوری در مطب تهران، از طریق صفحه نوبت‌دهی
                آنلاین یا اطلاعات تماس و نقشه مسیریابی زیر اقدام کنید.
              </p>

              <div className="mt-5">
                <Link
                  href="/consultation"
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-sm transition-colors hover:bg-brand-bright sm:text-sm"
                >
                  <CalendarCheck2 className="size-4 shrink-0" aria-hidden="true" />
                  <span>گرفتن نوبت</span>
                </Link>
              </div>

              <div className="mt-6 space-y-4 rounded-2xl border border-primary-foreground/12 bg-primary-foreground/6 p-5 backdrop-blur-xs">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4.5 shrink-0 text-brand-bright" />
                  <div>
                    <p className="text-xs text-primary-foreground/70">
                      نشانی مطب تهران
                    </p>
                    <p className="mt-1 text-sm font-medium leading-7 text-primary-foreground">
                      {CLINIC_INFO.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-primary-foreground/10 pt-3.5">
                  <Phone className="mt-1 size-4 shrink-0 text-brand-bright" />
                  <div className="flex-1">
                    <p className="text-xs text-primary-foreground/70">
                      شماره‌های تماس مطب و پشتیبانی
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {CLINIC_PHONES.map((item) => (
                        <a
                          key={item.href}
                          href={item.href}
                          dir="ltr"
                          title={item.label}
                          className="inline-flex items-center rounded-xl border border-primary-foreground/15 bg-primary-foreground/10 px-3 py-1.5 text-xs font-bold tracking-wide text-primary-foreground transition-colors hover:border-brand-bright hover:bg-brand hover:text-brand-foreground"
                        >
                          {item.display}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Schedule Card */}
            <div className="rounded-2xl border border-primary-foreground/12 bg-primary-foreground/6 p-5 backdrop-blur-xs sm:p-6 lg:col-span-5">
              <div className="flex items-center gap-2.5 border-b border-primary-foreground/12 pb-4">
                <span className="flex size-9 items-center justify-center rounded-xl bg-brand text-brand-foreground">
                  <Clock className="size-4.5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-primary-foreground">
                    تقویم حضور پزشک
                  </h3>
                  <p className="text-xs text-primary-foreground/70">
                    ساعات ویزیت و مشاوره در مطب تهران
                  </p>
                </div>
              </div>

              <ul className="mt-4 divide-y divide-primary-foreground/10">
                {CLINIC_SCHEDULE.map((item) => (
                  <li
                    key={item.day}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span className="font-medium text-primary-foreground/90">
                      {item.day}
                    </span>
                    <span className="rounded-lg bg-primary-foreground/10 px-2.5 py-1 text-xs font-semibold text-brand-bright">
                      {item.hours}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-4 rounded-xl bg-primary-foreground/8 px-3.5 py-2.5 text-xs leading-6 text-primary-foreground/75">
                جمعه‌ها و روزهای تعطیل رسمی مطب تعطیل است.
              </p>
            </div>
          </div>
        </div>

        {/* Dedicated Interactive Map & Navigation Apps Card */}
        <div className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-xl shadow-primary/15">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-brand-bright/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />

          <div className="relative flex flex-col justify-between gap-4 border-b border-primary-foreground/12 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/25 text-brand-bright ring-1 ring-brand-bright/30">
                <Navigation className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-primary-foreground">
                  موقعیت مطب روی نقشه و مسیریابی مستقیم
                </h3>
                <p className="mt-0.5 text-xs text-primary-foreground/75">
                  اپلیکیشن مسیریابی دلخواه خود را انتخاب کنید تا مستقیم باز شود
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {MAP_APPS.map((app) => (
                <a
                  key={app.id}
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-primary-foreground/15 bg-primary-foreground/10 px-4 py-2 text-xs font-bold text-primary-foreground transition-all duration-200 hover:border-brand-bright hover:bg-brand hover:text-brand-foreground sm:text-sm"
                >
                  <MapPin className="size-3.5 shrink-0 text-brand-bright" />
                  <span>{app.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="relative h-72 w-full bg-primary/80 sm:h-88">
            <iframe
              title={`موقعیت مطب ${CLINIC_INFO.doctorName} روی نقشه`}
              src={CLINIC_INFO.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="size-full border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
