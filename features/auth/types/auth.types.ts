import type { z } from "zod";
import type { AuthUser } from "@/types/api.types";
import type {
  completeProfileSchema,
  loginSchema,
  verifyOtpSchema,
} from "../schemas/auth.schemas";

export type LoginFormValues = z.input<typeof loginSchema>;
export type LoginPayload = z.output<typeof loginSchema>;

export type VerifyOtpFormValues = z.input<typeof verifyOtpSchema>;
export type VerifyOtpPayload = z.output<typeof verifyOtpSchema>;

export type CompleteProfileFormValues = z.input<typeof completeProfileSchema>;
export type CompleteProfilePayload = z.output<typeof completeProfileSchema>;

export interface OtpRequestData {
  phone: string;
  expiresInSeconds: number;
  devOtp?: string;
}

export interface OtpVerifyData {
  user: AuthUser;
}

export interface LogoutData {
  loggedOut: boolean;
}

export interface PendingOtpMeta {
  phone: string;
  expiresInSeconds?: number;
  devOtp?: string;
}
