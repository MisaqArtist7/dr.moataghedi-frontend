import { apiClient } from "@/lib/api-client";
import type { PaginationMeta, TicketStatus } from "@/types/api.types";
import type {
  CreateTicketPayload,
  SupportTicketItem,
  TicketMessageItem,
} from "../types/support.types";

/**
 * Support & Consultation Tickets API services aligned with
 * `agent/backend/backend.md` Section 4.10 (`/api/v1/tickets`).
 */

// --- Patient / User Endpoints ---

export async function createSupportTicket(
  payload: CreateTicketPayload
): Promise<SupportTicketItem> {
  const res = await apiClient.post<SupportTicketItem>("/tickets", payload);
  return res.data;
}

export async function fetchMyTickets(params?: {
  page?: number;
  limit?: number;
  status?: TicketStatus | "";
}): Promise<{ data: SupportTicketItem[]; meta?: PaginationMeta }> {
  const search = new URLSearchParams();
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.status) search.set("status", params.status);
  const qs = search.toString();

  const res = await apiClient.get<SupportTicketItem[]>(
    `/tickets/my${qs ? `?${qs}` : ""}`
  );
  return { data: res.data, meta: res.meta };
}

export async function fetchMyTicketById(
  id: string
): Promise<SupportTicketItem> {
  const res = await apiClient.get<SupportTicketItem>(`/tickets/my/${id}`);
  return res.data;
}

export async function sendPatientTicketMessage(
  ticketId: string,
  message: string
): Promise<TicketMessageItem> {
  const res = await apiClient.post<TicketMessageItem>(
    `/tickets/my/${ticketId}/messages`,
    { message }
  );
  return res.data;
}

export async function closeMyTicket(
  ticketId: string
): Promise<SupportTicketItem> {
  const res = await apiClient.patch<SupportTicketItem>(
    `/tickets/my/${ticketId}/close`
  );
  return res.data;
}

export async function deleteMyTicket(ticketId: string): Promise<void> {
  await apiClient.delete(`/tickets/my/${ticketId}`);
}

// --- Admin / Secretary Endpoints ---

export async function fetchAllTickets(params?: {
  page?: number;
  limit?: number;
  status?: TicketStatus | "";
  search?: string;
}): Promise<{ data: SupportTicketItem[]; meta?: PaginationMeta }> {
  const search = new URLSearchParams();
  if (params?.page) search.set("page", String(params.page));
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.status) search.set("status", params.status);
  if (params?.search?.trim()) search.set("search", params.search.trim());
  const qs = search.toString();

  const res = await apiClient.get<SupportTicketItem[]>(
    `/tickets${qs ? `?${qs}` : ""}`
  );
  return { data: res.data, meta: res.meta };
}

export async function fetchStaffTicketById(
  id: string
): Promise<SupportTicketItem> {
  const res = await apiClient.get<SupportTicketItem>(`/tickets/${id}`);
  return res.data;
}

export async function sendStaffTicketReply(
  ticketId: string,
  message: string
): Promise<TicketMessageItem> {
  const res = await apiClient.post<TicketMessageItem>(
    `/tickets/${ticketId}/messages`,
    { message }
  );
  return res.data;
}

export async function updateTicketStatus(
  ticketId: string,
  status: TicketStatus
): Promise<SupportTicketItem> {
  const res = await apiClient.patch<SupportTicketItem>(
    `/tickets/${ticketId}/status`,
    { status }
  );
  return res.data;
}
