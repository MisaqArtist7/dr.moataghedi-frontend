import Image from "next/image";
import {
  CalendarClock,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import { CLINIC_SCHEDULE } from "@/lib/site-config";
import { CLINIC_INFO } from "../data/landing-content";

export function ContactCtaSection() {
  return (
    <section id="contact" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-primary-foreground shadow-xl shadow-primary/15 sm:px-10 sm:py-14 lg:px-12">
          {/* Decorative teal glow from CSS variable */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-20 size-80 rounded-full bg-brand-bright/25 blur-3xl"
          />

          <div className="relative grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left/Top Info & Address */}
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
                برای رزرو نوبت مشاوره حضوری در مطب تهران، از طریق اطلاعات تماس
                و مسیریابی زیر اقدام کنید.
              </p>

              {/* Address & Phone Box */}
              <div className="mt-7 space-y-4 rounded-2xl border border-primary-foreground/12 bg-primary-foreground/6 p-5 backdrop-blur-xs">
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

                {/* Map Navigation Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 border-t border-primary-foreground/10 pt-3.5">
                  <span className="inline-flex items-center gap-1.5 text-xs text-primary-foreground/70">
                    <Navigation className="size-3.5 text-brand-bright" />
                    <span>مسیریابی با:</span>
                  </span>
                  <a
                    href={CLINIC_INFO.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary-foreground/12 px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-brand hover:text-brand-foreground"
                  >
                    <span>گوگل مپ</span>
                    <ExternalLink className="size-3" />
                  </a>
                  <a
                    href={CLINIC_INFO.neshanUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary-foreground/12 px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-brand hover:text-brand-foreground"
                  >
                    <span>نشان</span>
                    <ExternalLink className="size-3" />
                  </a>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-primary-foreground/10 pt-3.5">
                  <div className="flex items-center gap-3">
                    <Phone className="size-4 shrink-0 text-brand-bright" />
                    <div>
                      <p className="text-xs text-primary-foreground/70">
                        تلفن پذیرش مطب
                      </p>
                      <p
                        dir="ltr"
                        className="mt-0.5 text-right text-sm font-bold"
                      >
                        {CLINIC_INFO.phone}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right/Schedule Table Card */}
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
      </div>
    </section>
  );
}
