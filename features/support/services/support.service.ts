import { apiClient, ApiError } from "@/lib/api-client";
import type {
  SupportQuestionItem,
  SupportQuestionPayload,
} from "../types/support.types";

/**
 * Support / Patient Custom Questions service.
 * Target backend endpoints:
 * - POST   /api/v1/support/questions           (Authenticated USER)
 * - GET    /api/v1/support/questions/my        (Authenticated USER)
 * - GET    /api/v1/support/questions           (Roles: SUPER_ADMIN, SECRETARY)
 * - PATCH  /api/v1/support/questions/:id/reply (Roles: SUPER_ADMIN, SECRETARY)
 *
 * Until these endpoints are added to NestJS, 404/network responses gracefully fall back
 * to a local browser preview store so the full patient <-> admin flow works immediately.
 */

const FALLBACK_STORAGE_KEY = "dr_moataghedi_support_questions_preview";

function readPreviewStore(): SupportQuestionItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(FALLBACK_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SupportQuestionItem[]) : [];
  } catch {
    return [];
  }
}

function writePreviewStore(items: SupportQuestionItem[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

function shouldFallback(err: unknown): boolean {
  return (
    err instanceof ApiError && (err.statusCode === 404 || err.statusCode === 0)
  );
}

export async function submitSupportQuestion(
  payload: SupportQuestionPayload,
  author?: { id: string; fullName?: string | null; phone: string }
): Promise<SupportQuestionItem> {
  try {
    const res = await apiClient.post<SupportQuestionItem>(
      "/support/questions",
      payload
    );
    return res.data;
  } catch (err) {
    if (!shouldFallback(err)) throw err;
    const item: SupportQuestionItem = {
      id: `local-${Date.now()}`,
      userId: author?.id,
      userFullName: author?.fullName,
      userPhone: author?.phone,
      subject: payload.subject,
      question: payload.question,
      status: "PENDING",
      answer: null,
      answeredAt: null,
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...readPreviewStore()];
    writePreviewStore(next);
    return item;
  }
}

export async function fetchMySupportQuestions(
  userId?: string
): Promise<SupportQuestionItem[]> {
  try {
    const res = await apiClient.get<SupportQuestionItem[]>(
      "/support/questions/my"
    );
    return res.data;
  } catch (err) {
    if (!shouldFallback(err)) throw err;
    const all = readPreviewStore();
    return userId ? all.filter((q) => !q.userId || q.userId === userId) : all;
  }
}

export async function fetchAllSupportQuestions(): Promise<
  SupportQuestionItem[]
> {
  try {
    const res = await apiClient.get<SupportQuestionItem[]>(
      "/support/questions"
    );
    return res.data;
  } catch (err) {
    if (!shouldFallback(err)) throw err;
    return readPreviewStore();
  }
}

export async function replyToSupportQuestion(
  id: string,
  answer: string
): Promise<SupportQuestionItem> {
  try {
    const res = await apiClient.patch<SupportQuestionItem>(
      `/support/questions/${id}/reply`,
      { answer }
    );
    return res.data;
  } catch (err) {
    if (!shouldFallback(err)) throw err;
    const all = readPreviewStore();
    const updatedList = all.map((item) =>
      item.id === id
        ? {
            ...item,
            status: "ANSWERED" as const,
            answer,
            answeredAt: new Date().toISOString(),
          }
        : item
    );
    writePreviewStore(updatedList);
    const found = updatedList.find((i) => i.id === id);
    if (!found) {
      throw new ApiError({ statusCode: 404, message: "سوال مورد نظر یافت نشد." });
    }
    return found;
  }
}
