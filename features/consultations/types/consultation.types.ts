import type { z } from "zod";
import type {
  ConsultationStatus,
  ConsultationType,
  NoseType,
} from "@/types/api.types";
import type {
  consultationFormSchema,
  trackConsultationSchema,
} from "../schemas/consultation.schemas";

export type ConsultationFormInput = z.input<typeof consultationFormSchema>;
export type ConsultationFormOutput = z.output<typeof consultationFormSchema>;

export type TrackConsultationInput = z.input<typeof trackConsultationSchema>;

export interface CreateConsultationPayload {
  fullName: string;
  phone: string;
  age?: number;
  city?: string;
  type: ConsultationType;
  noseType?: NoseType;
  hasPreviousSurgery: boolean;
  hasBreathingIssue: boolean;
  patientNote?: string;
}

export interface ConsultationRecord {
  id: string;
  trackingCode: string;
  fullName: string;
  phone?: string;
  type: ConsultationType;
  status: ConsultationStatus;
  noseType?: NoseType | null;
  preferredDate?: string | null;
  scheduledAt?: string | null;
  queueNumber?: number | null;
  clinicMessage?: string | null;
  createdAt: string;
}
