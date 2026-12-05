import type { z } from "zod";
import type {
  supportQuestionSchema,
  supportReplySchema,
} from "../schemas/support.schemas";

export type SupportQuestionStatus = "PENDING" | "ANSWERED";

export interface SupportQuestionItem {
  id: string;
  userId?: string;
  userFullName?: string | null;
  userPhone?: string;
  subject: string;
  question: string;
  status: SupportQuestionStatus;
  answer?: string | null;
  answeredAt?: string | null;
  createdAt: string;
}

export type SupportQuestionFormInput = z.input<typeof supportQuestionSchema>;
export type SupportQuestionPayload = z.output<typeof supportQuestionSchema>;
export type SupportReplyPayload = z.output<typeof supportReplySchema>;

export const SUPPORT_STATUS_LABELS: Record<SupportQuestionStatus, string> = {
  PENDING: "در انتظار پاسخ",
  ANSWERED: "پاسخ داده شده",
};
