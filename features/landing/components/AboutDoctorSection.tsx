import {
  Award,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  ScanFace,
  Stethoscope,
} from "lucide-react";
import {
  CLINIC_INFO,
  DOCTOR_CREDENTIALS,
  DOCTOR_HIGHLIGHTS,
} from "../data/landing-content";

const HIGHLIGHT_ICONS = [Stethoscope, ScanFace, Award, HeartHandshake];

export function AboutDoctorSection() {
  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <span className="text-xs font-semibold tracking-wide text-brand">
            درباره پزشک و سوابق علمی
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold leading-snug tracking-tight text-foreground sm:text-3xl">
            {CLINIC_INFO.doctorName}
          </h2>
          <p className="mt-1.5 text-sm font-semibold text-brand">
            {CLINIC_INFO.specialty}
          </p>

          <p className="mt-4 text-sm leading-8 text-muted-foreground sm:text-base">
            {CLINIC_INFO.doctorName}، فوق تخصص جراحی پلاستیک، ترمیمی و سوختگی در
            تهران هستند. ایشان عضو انجمن جراحان پلاستیک ایران و انجمن زیبایی
            آمریکا بوده و سابقه استادیاری در دانشگاه علوم پزشکی بابل را دارند.
            تجربه و دقت جراحی ایشان در هر دو نوع بینی استخوانی و گوشتی — به‌ویژه
            تمرکز تخصصی بر{" "}
            <strong className="font-semibold text-foreground">
              جراحی بینی‌های گوشتی و ترمیمی
            </strong>{" "}
            — باعث شده مراجعین با اطمینان خاطر ایشان را انتخاب کنند.
          </p>

          {/* Credentials Card */}
          <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-sm shadow-primary/5">
            <div className="flex items-center gap-2 text-sm font-bold text-primary">
              <GraduationCap className="size-4.5 text-brand" />
              <span>گواهینامه‌ها و افتخارات علمی</span>
            </div>
            <ul className="mt-4 space-y-2.5">
              {DOCTOR_CREDENTIALS.map((credential) => (
                <li
                  key={credential}
                  className="flex items-start gap-2.5 text-xs leading-6 text-foreground/90 sm:text-sm"
                >
                  <CheckCircle2 className="mt-1 size-4 shrink-0 text-brand" />
                  <span>{credential}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          {DOCTOR_HIGHLIGHTS.map((item, idx) => {
            const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm shadow-primary/5 transition-colors hover:border-brand/50"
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
