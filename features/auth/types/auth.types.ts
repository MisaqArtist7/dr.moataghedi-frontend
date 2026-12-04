import type { z } from "zod";
import type { AuthUser } from "@/types/api.types";
import type {
  loginSchema,
  registerSchema,
  verifyOtpSchema,
} from "../schemas/auth.schemas";

export type LoginFormValues = z.input<typeof loginSchema>;
export type LoginPayload = z.output<typeof loginSchema>;

export type RegisterFormValues = z.input<typeof registerSchema>;
export type RegisterPayload = z.output<typeof registerSchema>;

export type VerifyOtpFormValues = z.input<typeof verifyOtpSchema>;
export type VerifyOtpPayload = z.output<typeof verifyOtpSchema>;

export type AuthFlowMode = "login" | "register";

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
  mode: AuthFlowMode;
  fullName?: string;
  expiresInSeconds?: number;
  devOtp?: string;
}
