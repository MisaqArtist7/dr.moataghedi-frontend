import { Award, HeartHandshake, ScanFace, Stethoscope } from "lucide-react";
import { CLINIC_INFO, DOCTOR_HIGHLIGHTS } from "../data/landing-content";

const HIGHLIGHT_ICONS = [Stethoscope, Award, ScanFace, HeartHandshake];

export function AboutDoctorSection() {
  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <span className="text-xs font-semibold tracking-wide text-brand">
            فلسفه جراحی و تخصص
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold leading-snug tracking-tight text-foreground sm:text-3xl">
            چرا مراجعین {CLINIC_INFO.doctorName} را برای جراحی بینی انتخاب
            می‌کنند؟
          </h2>
          <p className="mt-4 text-sm leading-8 text-muted-foreground sm:text-base">
            جراحی زیبایی بینی ترکیبی از دانش دقیق آناتومی، مهارت جراحی و درک
            هنری از تناسب چهره است. هدف ما ساختن یک فرم استاندارد و تکراری نیست؛
            بلکه رسیدن به زیباترین نسخه طبیعی چهره خود شماست.
          </p>

          <div className="mt-7 rounded-2xl border border-brand/25 bg-brand-soft/80 p-5">
            <p className="text-sm font-semibold text-primary">
              «بهترین نتیجه رینوپلاستی زمانی است که اطرافیان متوجه زیبایی و
              تناسب بیشتر چهره شما شوند، بی‌آنکه نشانی از جراحی مصنوعی ببینند.»
            </p>
            <p className="mt-2.5 text-xs font-medium text-muted-foreground">
              — {CLINIC_INFO.doctorName}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          {DOCTOR_HIGHLIGHTS.map((item, idx) => {
            const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-xs transition-colors hover:border-brand/50"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
