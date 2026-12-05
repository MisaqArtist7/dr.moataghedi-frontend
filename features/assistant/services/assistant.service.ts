import { apiClient } from "@/lib/api-client";
import type {
  AssistantAnswer,
  AssistantTopic,
} from "../types/assistant.types";

/**
 * Guided Smart Clinic Assistant services aligned with `agent/backend/backend.md` Section 4.9.
 */

export async function fetchAssistantTopics(): Promise<AssistantTopic[]> {
  const res = await apiClient.get<AssistantTopic[]>("/assistant/topics", {
    skipAuthRefresh: true,
  });
  return res.data;
}

export async function askAssistantTopic(
  topicId: string
): Promise<AssistantAnswer> {
  const res = await apiClient.post<AssistantAnswer>(
    "/assistant/ask",
    { topicId },
    { skipAuthRefresh: true }
  );
  return res.data;
}
