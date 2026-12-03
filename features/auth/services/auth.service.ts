import type {
  AuthActionResult,
  AuthFlowMode,
  LoginPayload,
  RegisterPayload,
  VerifyOtpPayload,
} from "../types/auth.types";

/**
 * Placeholder auth services while backend endpoints are under development.
 * Replace each implementation with real API calls once `agent/documentation.md`
 * specifies the auth endpoints and token/cookie strategy.
 */

const SIMULATED_DELAY_MS = 450;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function requestLoginOtp(
  payload: LoginPayload
): Promise<AuthActionResult> {
  await delay(SIMULATED_DELAY_MS);
  return {
    ok: true,
    message: `کد تایید (حالت پیش‌نمایش) برای شماره ${payload.phone} ارسال شد.`,
  };
}

export async function requestRegisterOtp(
  payload: RegisterPayload
): Promise<AuthActionResult> {
  await delay(SIMULATED_DELAY_MS);
  return {
    ok: true,
    message: `کد تایید ثبت‌نام (حالت پیش‌نمایش) برای شماره ${payload.phone} ارسال شد.`,
  };
}

export async function verifyOtpCode(
  payload: VerifyOtpPayload & { phone: string; mode: AuthFlowMode }
): Promise<AuthActionResult> {
  await delay(SIMULATED_DELAY_MS);
  return {
    ok: true,
    message: `کد ${payload.code} برای شماره ${payload.phone} در حالت پیش‌نمایش تایید شد. پس از اتصال بکند، ورود نهایی انجام می‌شود.`,
  };
}

export async function resendOtpCode(
  phone: string
): Promise<AuthActionResult> {
  await delay(SIMULATED_DELAY_MS);
  return {
    ok: true,
    message: `کد تایید مجدداً (حالت پیش‌نمایش) برای ${phone} ارسال شد.`,
  };
}
