export interface AssistantTopic {
  id: string;
  title: string;
  category?: string | null;
  sortOrder: number;
}

export interface AssistantAnswer {
  id: string;
  title: string;
  category?: string | null;
  answer: string;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  category?: string | null;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  isStreaming?: boolean;
  deliveryStatus?: "sending" | "sent" | "read";
}
