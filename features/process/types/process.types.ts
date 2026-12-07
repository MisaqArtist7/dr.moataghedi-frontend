export type ProcessIconName =
  | "age"
  | "consultation"
  | "labs"
  | "imaging"
  | "surgery"
  | "recovery";

export interface ProcessHighlight {
  label: string;
  value: string;
}

export interface ProcessNotice {
  tone: "info" | "warning" | "success";
  title: string;
  description: string;
}

export interface ProcessActionLink {
  label: string;
  href: string;
  variant?: "primary" | "outline";
}

export interface SurgeryProcessStep {
  id: string;
  stepNumber: string;
  title: string;
  subtitle: string;
  icon: ProcessIconName;
  summary: string;
  highlights?: ProcessHighlight[];
  checklist: string[];
  notice?: ProcessNotice;
  actions?: ProcessActionLink[];
}
