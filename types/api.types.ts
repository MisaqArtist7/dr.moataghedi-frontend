export type UserRole = "SUPER_ADMIN" | "SECRETARY" | "USER";
export type NoseType = "BONY" | "FLESHY" | "COMBINATION";
export type ConsultationType = "IN_PERSON" | "ONLINE";
export type ConsultationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED";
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
};
