import { apiClient } from "@/lib/api-client";
import type {
  ConsultationRecord,
  CreateConsultationPayload,
} from "../types/consultation.types";

/**
 * Consultation services aligned with `agent/backend/backend.md` Section 4.4.
 */

export async function createConsultation(
  payload: CreateConsultationPayload
): Promise<ConsultationRecord> {
  const res = await apiClient.post<ConsultationRecord>(
    "/consultations",
    payload
  );
  return res.data;
}

export async function trackConsultation(
  trackingCode: string
): Promise<ConsultationRecord> {
  const res = await apiClient.get<ConsultationRecord>(
    `/consultations/track/${encodeURIComponent(trackingCode.trim())}`,
    { skipAuthRefresh: true }
  );
  return res.data;
}

export async function getMyConsultations(): Promise<ConsultationRecord[]> {
  const res = await apiClient.get<ConsultationRecord[]>("/consultations/my");
  return res.data;
}

export async function cancelMyConsultation(
  id: string
): Promise<ConsultationRecord> {
  const res = await apiClient.patch<ConsultationRecord>(
    `/consultations/my/${encodeURIComponent(id)}/cancel`
  );
  return res.data;
}
