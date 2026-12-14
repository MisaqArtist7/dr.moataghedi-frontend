import type { z } from "zod";
import type { AuthUser } from "@/types/api.types";
import type {
  adminLoginSchema,
  completeProfileSchema,
} from "../schemas/auth.schemas";

export type AdminLoginFormValues = z.input<typeof adminLoginSchema>;
export type AdminLoginPayload = z.output<typeof adminLoginSchema>;

export type CompleteProfileFormValues = z.input<typeof completeProfileSchema>;
export type CompleteProfilePayload = z.output<typeof completeProfileSchema>;

export interface AuthSessionData {
  user: AuthUser;
}

export interface LogoutData {
  loggedOut: boolean;
}
