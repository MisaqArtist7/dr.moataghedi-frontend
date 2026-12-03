import type {
  AuthServiceResponse,
  LoginPayload,
  RegisterPayload,
  VerifyOtpPayload,
} from "../types/auth.types";

const MOCK_DELAY_MS = 450;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Placeholder auth service until backend endpoints are added to `agent/documentation.md`.
 * Replace the body of each function with real API client calls when backend is ready.
 */
export async function requestLoginOtp(
  payload: LoginPayload
): Promise<AuthServiceResponse> {
  await sleep(MOCK_DELAY_MS);
  return {
    ok: true,
    message: `کد تایید به شماره ${payload.phone} ارسال شد (حالت پیش‌نمایش).`,
  };
}

export async function requestRegisterOtp(
  payload: RegisterPayload
): Promise<AuthServiceResponse> {
  await sleep(MOCK_DELAY_MS);
  return {
    ok: true,
    message: `اطلاعات ثبت اولیه شد و کد تایید به شماره ${payload.phone} ارسال گردید (حالت پیش‌نمایش).`,
  };
}

export async function verifyOtpCode(
  payload: VerifyOtpPayload
): Promise<AuthServiceResponse> {
  await sleep(MOCK_DELAY_MS);
  return {
    ok: true,
    message:
      payload.flow === "register"
        ? "شماره موبایل شما با موفقیت تایید شد. پس از اتصال به سرور، به پنل کاربری هدایت می‌شوید."
        : "ورود شما با موفقیت تایید شد. پس از اتصال به سرور، به پنل کاربری هدایت می‌شوید.",
  };
}

export async function resendOtpCode(
  phone: string
): Promise<AuthServiceResponse> {
  await sleep(MOCK_DELAY_MS);
  return {
    ok: true,
    message: `کد تایید جدید به شماره ${phone} ارسال شد (حالت پیش‌نمایش).`,
  };
}
