import { apiClient } from "@/lib/api-client";
import type {
  AuthUser,
  ConsultationStatus,
  ConsultationType,
  NoseType,
  PaginationMeta,
  UserRole,
} from "@/types/api.types";

export interface StaffConsultationItem {
  id: string;
  trackingCode: string;
  fullName: string;
  phone: string;
  age?: number | null;
  city?: string | null;
  type: ConsultationType;
  status: ConsultationStatus;
  noseType?: NoseType | null;
  hasPreviousSurgery?: boolean;
  hasBreathingIssue?: boolean;
  patientNote?: string | null;
  staffNote?: string | null;
  preferredDate?: string | null;
  scheduledAt?: string | null;
  createdAt: string;
}

export async function fetchAllConsultations(params?: {
  page?: number;
  limit?: number;
  status?: ConsultationStatus | "";
  search?: string;
}): Promise<{ data: StaffConsultationItem[]; meta?: PaginationMeta }> {
  const search = new URLSearchParams();
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.status) search.set("status", params.status);
  if (params?.search?.trim()) search.set("search", params.search.trim());
  const qs = search.toString();

  const res = await apiClient.get<StaffConsultationItem[]>(
    `/consultations${qs ? `?${qs}` : ""}`
  );
  return { data: res.data, meta: res.meta };
}

export async function updateConsultationById(
  id: string,
  payload: {
    status?: ConsultationStatus;
    scheduledAt?: string;
    staffNote?: string;
  }
): Promise<StaffConsultationItem> {
  const res = await apiClient.patch<StaffConsultationItem>(
    `/consultations/${id}`,
    payload
  );
  return res.data;
}

export async function deleteConsultationById(id: string): Promise<void> {
  await apiClient.delete(`/consultations/${id}`);
}

export async function fetchAllUsers(params?: {
  page?: number;
  limit?: number;
  role?: UserRole | "";
  search?: string;
}): Promise<{ data: AuthUser[]; meta?: PaginationMeta }> {
  const search = new URLSearchParams();
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.role) search.set("role", params.role);
  if (params?.search?.trim()) search.set("search", params.search.trim());
  const qs = search.toString();

  const res = await apiClient.get<AuthUser[]>(`/users${qs ? `?${qs}` : ""}`);
  return { data: res.data, meta: res.meta };
}

export async function updateUserById(
  id: string,
  payload: { fullName?: string; role?: UserRole; isActive?: boolean }
): Promise<AuthUser> {
  const res = await apiClient.patch<AuthUser>(`/users/${id}`, payload);
  return res.data;
}

export async function deleteUserById(id: string): Promise<void> {
  await apiClient.delete(`/users/${id}`);
}
