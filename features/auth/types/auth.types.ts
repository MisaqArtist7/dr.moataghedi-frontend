export type AuthFlow = "login" | "register";

export interface LoginPayload {
  phone: string;
}

export interface RegisterPayload {
  fullName: string;
  phone: string;
  nationalCode?: string;
}

export interface VerifyOtpPayload {
  phone: string;
  code: string;
  flow: AuthFlow;
}

export interface AuthServiceResponse {
  ok: boolean;
  message: string;
}
