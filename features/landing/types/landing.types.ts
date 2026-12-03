export interface NavItem {
  label: string;
  href: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  tag: string;
}

export interface DoctorHighlight {
  title: string;
  description: string;
}

export interface JourneyStep {
  step: string;
  title: string;
  description: string;
}

export interface TestimonialItem {
  id: string;
  patientName: string;
  procedure: string;
  timeframe: string;
  quote: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export type ContactChannelKind = "telegram" | "bale" | "instagram" | "phone";

export interface ContactChannel {
  id: ContactChannelKind;
  label: string;
  href: string;
  external?: boolean;
}
