import type { z } from "zod";
import type { TicketStatus, UserRole } from "@/types/api.types";
import type {
  createTicketSchema,
  ticketMessageSchema,
} from "../schemas/support.schemas";

export interface TicketSender {
  id: string;
  fullName: string | null;
  role: UserRole;
}

export interface TicketMessageItem {
  id: string;
  message?: string;
  body?: string;
  content?: string;
  isFromStaff: boolean;
  createdAt: string;
  sender?: TicketSender | null;
}

export function getTicketMessageText(msg: TicketMessageItem): string {
  return msg.message || msg.content || msg.body || "";
}

export interface SupportTicketItem {
  id: string;
  ticketCode: string;
  subject: string;
  status: TicketStatus;
  lastMessageAt?: string;
  createdAt: string;
  user?: {
    id: string;
    fullName: string | null;
    phone: string;
  } | null;
  messages?: TicketMessageItem[];
  _count?: {
    messages: number;
  };
}

export type CreateTicketFormInput = z.input<typeof createTicketSchema>;
export type CreateTicketPayload = z.output<typeof createTicketSchema>;
export type TicketMessagePayload = z.output<typeof ticketMessageSchema>;

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "باز (در انتظار پاسخ)",
  ANSWERED: "پاسخ داده شده",
  CLOSED: "بسته شده",
};

export const TICKET_STATUS_STYLES: Record<
  TicketStatus,
  { badge: string; trigger: string; row: string; dot: string }
> = {
  OPEN: {
    badge: "bg-status-pending-soft text-status-pending border-status-pending/30",
    trigger:
      "bg-status-pending-soft text-status-pending border-status-pending/35 hover:border-status-pending/60",
    row: "border-r-4 border-r-status-pending bg-status-pending-soft/30",
    dot: "bg-status-pending",
  },
  ANSWERED: {
    badge:
      "bg-status-completed-soft text-status-completed border-status-completed/30",
    trigger:
      "bg-status-completed-soft text-status-completed border-status-completed/35 hover:border-status-completed/60",
    row: "border-r-4 border-r-status-completed bg-status-completed-soft/30",
    dot: "bg-status-completed",
  },
  CLOSED: {
    badge: "bg-muted text-muted-foreground border-border",
    trigger: "bg-muted text-muted-foreground border-border hover:border-brand/40",
    row: "border-r-4 border-r-muted-foreground/40 bg-muted/40",
    dot: "bg-muted-foreground",
  },
};
