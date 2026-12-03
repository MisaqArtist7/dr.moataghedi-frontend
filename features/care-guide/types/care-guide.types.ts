export type CarePhase = "before" | "after";

export interface CareQaItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface CarePhaseContent {
  id: CarePhase;
  title: string;
  shortTitle: string;
  subtitle: string;
  summaryTitle: string;
  quickTips: string[];
  items: CareQaItem[];
}
