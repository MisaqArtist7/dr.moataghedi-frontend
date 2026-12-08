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
  queueNumber?: number | null;
  clinicMessage?: string | null;
  createdAt: string;
}

export interface ConsultationStatsBucket {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  closed: number;
}

export interface ConsultationStats {
  inPerson: ConsultationStatsBucket;
  online: ConsultationStatsBucket;
}

export interface ScheduleConsultationPayload {
  scheduledAt: string;
  queueNumber?: number;
  clinicMessage?: string | null;
  staffNote?: string | null;
  sendSms?: boolean;
}

export interface UserNotificationItem {
  id: string;
  userId: string;
  type: "VISIT_SCHEDULED" | "VISIT_STATUS_CHANGED" | "GENERAL";
  title: string;
  body: string;
  consultationId?: string | null;
  metadata?: {
    trackingCode?: string;
    consultationType?: ConsultationType;
    scheduledAt?: string | null;
    queueNumber?: number;
  } | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
}

export async function fetchAllConsultations(params?: {
  page?: number;
  limit?: number;
  status?: ConsultationStatus | "";
  type?: ConsultationType | "";
  scheduledDate?: string;
  search?: string;
}): Promise<{ data: StaffConsultationItem[]; meta?: PaginationMeta }> {
  const search = new URLSearchParams();
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.status) search.set("status", params.status);
  if (params?.scheduledDate) search.set("scheduledDate", params.scheduledDate);
  if (params?.search?.trim()) search.set("search", params.search.trim());
  const qs = search.toString();

  const endpoint =
    params?.type === "IN_PERSON"
      ? "/consultations/in-person"
      : params?.type === "ONLINE"
        ? "/consultations/online"
        : "/consultations";

  const res = await apiClient.get<StaffConsultationItem[]>(
    `${endpoint}${qs ? `?${qs}` : ""}`
  );
  return { data: res.data, meta: res.meta };
}

export async function fetchConsultationsStats(): Promise<ConsultationStats> {
  const res = await apiClient.get<ConsultationStats>("/consultations/stats");
  return res.data;
}

export async function scheduleConsultationById(
  id: string,
  payload: ScheduleConsultationPayload
): Promise<StaffConsultationItem> {
  const res = await apiClient.patch<StaffConsultationItem>(
    `/consultations/${id}/schedule`,
    payload
  );
  return res.data;
}

export async function fetchMyNotifications(params?: {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}): Promise<{
  data: UserNotificationItem[];
  meta?: PaginationMeta & { unreadCount?: number };
}> {
  const search = new URLSearchParams();
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.unreadOnly) search.set("unreadOnly", "true");
  const qs = search.toString();

  const res = await apiClient.get<UserNotificationItem[]>(
    `/notifications/my${qs ? `?${qs}` : ""}`
  );
  return {
    data: res.data,
    meta: res.meta as (PaginationMeta & { unreadCount?: number }) | undefined,
  };
}

export async function markNotificationAsRead(
  id: string
): Promise<UserNotificationItem> {
  const res = await apiClient.patch<UserNotificationItem>(
    `/notifications/${id}/read`,
    {}
  );
  return res.data;
}

export async function markAllNotificationsAsRead(): Promise<{
  updatedCount: number;
}> {
  const res = await apiClient.patch<{ updatedCount: number }>(
    "/notifications/my/read-all",
    {}
  );
  return res.data;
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
  payload: {
    fullName?: string;
    phone?: string;
    nationalCode?: string | null;
    email?: string | null;
    role?: UserRole;
    isActive?: boolean;
  }
): Promise<AuthUser> {
  const res = await apiClient.patch<AuthUser>(`/users/${id}`, payload);
  return res.data;
}

export interface AdminAssistantTopic {
  id: string;
  title: string;
  category?: string | null;
  answer: string;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertAssistantTopicPayload {
  title: string;
  category?: string | null;
  answer: string;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export async function fetchAdminAssistantTopics(): Promise<
  AdminAssistantTopic[]
> {
  const res = await apiClient.get<AdminAssistantTopic[]>(
    "/assistant/admin/topics"
  );
  return res.data;
}

export async function createAdminAssistantTopic(
  payload: UpsertAssistantTopicPayload
): Promise<AdminAssistantTopic> {
  const res = await apiClient.post<AdminAssistantTopic>(
    "/assistant/topics",
    payload
  );
  return res.data;
}

export async function updateAdminAssistantTopic(
  id: string,
  payload: Partial<UpsertAssistantTopicPayload>
): Promise<AdminAssistantTopic> {
  const res = await apiClient.patch<AdminAssistantTopic>(
    `/assistant/topics/${id}`,
    payload
  );
  return res.data;
}

export async function deleteAdminAssistantTopic(id: string): Promise<void> {
  await apiClient.delete(`/assistant/topics/${id}`);
}

export type FaqPhase = "BEFORE_SURGERY" | "AFTER_SURGERY" | "GENERAL";

export interface AdminFaqItem {
  id: string;
  phase: FaqPhase;
  tag?: string | null;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
  category?: { id: string; name: string; slug: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertFaqPayload {
  phase: FaqPhase;
  tag?: string | null;
  question: string;
  answer: string;
  sortOrder?: number;
  isPublished?: boolean;
}

export async function fetchPublicFaqs(
  phase?: FaqPhase
): Promise<AdminFaqItem[]> {
  const qs = phase ? `?phase=${phase}` : "";
  const res = await apiClient.get<AdminFaqItem[]>(`/faqs${qs}`, {
    skipAuthRefresh: true,
  });
  return res.data;
}

export async function fetchAdminFaqs(
  phase?: FaqPhase
): Promise<AdminFaqItem[]> {
  const qs = phase ? `?phase=${phase}` : "";
  const res = await apiClient.get<AdminFaqItem[]>(`/faqs/admin${qs}`);
  return res.data;
}

export async function createAdminFaq(
  payload: UpsertFaqPayload
): Promise<AdminFaqItem> {
  const res = await apiClient.post<AdminFaqItem>("/faqs", payload);
  return res.data;
}

export async function updateAdminFaq(
  id: string,
  payload: Partial<UpsertFaqPayload>
): Promise<AdminFaqItem> {
  const res = await apiClient.patch<AdminFaqItem>(`/faqs/${id}`, payload);
  return res.data;
}

export async function deleteAdminFaq(id: string): Promise<void> {
  await apiClient.delete(`/faqs/${id}`);
}

export async function softDeleteTicketById(id: string): Promise<void> {
  await apiClient.delete(`/tickets/${id}`);
}

export interface TrashTicketItem {
  id: string;
  ticketCode: string;
  subject: string;
  status: "OPEN" | "ANSWERED" | "CLOSED";
  createdAt: string;
  deletedAt: string | null;
  user: { id: string; fullName: string | null; phone: string };
  _count: { messages: number };
}

export interface TrashConsultationItem {
  id: string;
  trackingCode: string;
  fullName: string;
  phone: string;
  city?: string | null;
  type: ConsultationType;
  status: ConsultationStatus;
  patientNote?: string | null;
  scheduledAt?: string | null;
  queueNumber?: number | null;
  createdAt: string;
  deletedAt: string | null;
}

export interface TrashUserItem {
  id: string;
  phone: string;
  fullName: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface TrashOverview {
  tickets: TrashTicketItem[];
  consultations: TrashConsultationItem[];
  users: TrashUserItem[];
  counts: {
    tickets: number;
    consultations: number;
    users: number;
    total: number;
  };
}

export type TrashCategory = "tickets" | "consultations" | "users";

export async function fetchTrashItems(): Promise<TrashOverview> {
  const res = await apiClient.get<TrashOverview>("/trash");
  return res.data;
}

export async function restoreTrashItem(
  category: TrashCategory,
  id: string
): Promise<void> {
  await apiClient.patch(`/trash/${category}/${id}/restore`);
}

export async function permanentDeleteTrashItem(
  category: TrashCategory,
  id: string
): Promise<void> {
  await apiClient.delete(`/trash/${category}/${id}/permanent`);
}
