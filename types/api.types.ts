export type UserRole = "SUPER_ADMIN" | "SECRETARY" | "USER";
export type NoseType = "BONY" | "FLESHY" | "COMBINATION";
export type ConsultationType = "IN_PERSON" | "ONLINE";
export type ConsultationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "CLOSED";
export type TicketStatus = "OPEN" | "ANSWERED" | "CLOSED";
export type PhotoAngle =
  | "FRONT"
  | "RIGHT_PROFILE"
  | "LEFT_PROFILE"
  | "BOTTOM"
  | "OTHER";

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  meta?: PaginationMeta;
  timestamp: string;
  path: string;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  error: string;
  errors?: unknown;
  data: null;
  timestamp: string;
  path: string;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface AuthUser {
  id: string;
  phone: string;
  role: UserRole;
  fullName: string | null;
  nationalCode: string | null;
  email: string | null;
  isPhoneVerified: boolean;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export const NOSE_TYPE_LABELS: Record<NoseType, string> = {
  BONY: "بینی استخوانی",
  FLESHY: "بینی گوشتی",
  COMBINATION: "بینی ترکیبی",
};

export const CONSULTATION_TYPE_LABELS: Record<ConsultationType, string> = {
  IN_PERSON: "مشاوره حضوری در مطب",
  ONLINE: "مشاوره آنلاین",
};

export const CONSULTATION_STATUS_LABELS: Record<ConsultationStatus, string> = {
  PENDING: "در انتظار بررسی منشی",
  CONFIRMED: "تایید شده",
  COMPLETED: "انجام شده",
  CANCELLED: "لغو شده",
  CLOSED: "بسته شده",
};

export const CONSULTATION_STATUS_STYLES: Record<
  ConsultationStatus,
  {
    badge: string;
    trigger: string;
    row: string;
    dot: string;
  }
> = {
  PENDING: {
    badge: "bg-status-pending-soft text-status-pending border-status-pending/30",
    trigger:
      "bg-status-pending-soft text-status-pending border-status-pending/35 hover:border-status-pending/60",
    row: "border-r-4 border-r-status-pending bg-status-pending-soft/35",
    dot: "bg-status-pending",
  },
  CONFIRMED: {
    badge:
      "bg-status-confirmed-soft text-status-confirmed border-status-confirmed/30",
    trigger:
      "bg-status-confirmed-soft text-status-confirmed border-status-confirmed/35 hover:border-status-confirmed/60",
    row: "border-r-4 border-r-status-confirmed bg-status-confirmed-soft/35",
    dot: "bg-status-confirmed",
  },
  COMPLETED: {
    badge:
      "bg-status-completed-soft text-status-completed border-status-completed/30",
    trigger:
      "bg-status-completed-soft text-status-completed border-status-completed/35 hover:border-status-completed/60",
    row: "border-r-4 border-r-status-completed bg-status-completed-soft/35",
    dot: "bg-status-completed",
  },
  CANCELLED: {
    badge:
      "bg-status-cancelled-soft text-status-cancelled border-status-cancelled/30",
    trigger:
      "bg-status-cancelled-soft text-status-cancelled border-status-cancelled/35 hover:border-status-cancelled/60",
    row: "border-r-4 border-r-status-cancelled bg-status-cancelled-soft/35",
    dot: "bg-status-cancelled",
  },
  CLOSED: {
    badge: "bg-slate-100 text-slate-700 border-slate-300",
    trigger:
      "bg-slate-100 text-slate-700 border-slate-300 hover:border-slate-400",
    row: "border-r-4 border-r-slate-500 bg-slate-100/60",
    dot: "bg-slate-500",
  },
};
