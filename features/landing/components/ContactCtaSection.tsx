import Image from "next/image";
import { CalendarClock, Clock, MapPin, Phone } from "lucide-react";
import { CLINIC_INFO } from "../data/landing-content";

export function ContactCtaSection() {
  return (
    <section id="contact" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-primary-foreground shadow-xl shadow-primary/15 sm:px-12 sm:py-16">
          {/* Decorative teal glow from CSS variable */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-20 size-80 rounded-full bg-brand-bright/25 blur-3xl"
          />

          <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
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
                <span>رزرو نوبت مشاوره</span>
              </span>

              <h2 className="mt-4 text-2xl font-extrabold leading-snug sm:text-3xl">
                آماده برداشتن اولین قدم با اطمینان کامل هستید؟
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-primary-foreground/80 sm:text-base">
                برای دریافت مشاوره تخصصی حضوری یا آنلاین با{" "}
                {CLINIC_INFO.doctorName}، از طریق راه‌های ارتباطی زیر با پذیرش
                کلینیک در تماس باشید. سامانه نوبت‌دهی و پنل بیمار به‌زودی در
                همین صفحه فعال می‌شود.
              </p>
            </div>

            <div className="space-y-3.5 rounded-2xl border border-primary-foreground/12 bg-primary-foreground/6 p-5 backdrop-blur-xs sm:p-6 lg:col-span-5">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand-bright" />
                <div>
                  <p className="text-xs text-primary-foreground/70">
                    تلفن پذیرش کلینیک
                  </p>
                  <p dir="ltr" className="mt-0.5 text-right text-sm font-bold">
                    {CLINIC_INFO.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-primary-foreground/10 pt-3.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-brand-bright" />
                <div>
                  <p className="text-xs text-primary-foreground/70">
                    ساعات پاسخگویی
                  </p>
                  <p className="mt-0.5 text-sm font-medium">
                    {CLINIC_INFO.hours}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-primary-foreground/10 pt-3.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-bright" />
                <div>
                  <p className="text-xs text-primary-foreground/70">
                    نشانی مطب
                  </p>
                  <p className="mt-0.5 text-sm leading-6 text-primary-foreground/90">
                    {CLINIC_INFO.address}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
