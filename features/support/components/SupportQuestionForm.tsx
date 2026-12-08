"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  LayoutDashboard,
  Loader2,
  LockKeyhole,
  LogIn,
  MessageSquarePlus,
  SendHorizontal,
  ShieldCheck,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  getPanelLabelForRole,
  getPanelRouteForRole,
  isStaffRole,
  ROLE_LABELS,
  useAuth,
} from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { createTicketSchema } from "../schemas/support.schemas";
import {
  createSupportTicket,
  fetchMyTickets,
} from "../services/support.service";
import type {
  CreateTicketFormInput,
  CreateTicketPayload,
  SupportTicketItem,
} from "../types/support.types";

const MAX_OPEN_TICKETS = 3;

const TICKET_PRESETS: Record<string, { subject: string; message: string }> = {
  "profile-change": {
    subject: "درخواست تغییر اطلاعات شخصی",
    message:
      "سلام و وقت بخیر،\nبرخی از اطلاعات شخصی ثبت‌شده در پرونده من به اشتباه وارد شده و نیاز به تغییر دارد. لطفاً اصلاح کنید.\n",
  },
};

export function SupportQuestionForm() {
  const { user, isLoading } = useAuth();
  const searchParams = useSearchParams();
  const presetKey = searchParams.get("preset") ?? "";
  const preset = presetKey ? TICKET_PRESETS[presetKey] : undefined;
  const [createdTicket, setCreatedTicket] = useState<SupportTicketItem | null>(
    null
  );
  const [copied, setCopied] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [openTicketCount, setOpenTicketCount] = useState(0);
  const [checkingLimit, setCheckingLimit] = useState(false);
  const [streamingField, setStreamingField] = useState<
    "subject" | "message" | null
  >(null);
  const streamCancelRef = useRef(false);
  const streamedPresetRef = useRef<string | null>(null);

  useEffect(() => {
    if (!createdTicket) return;
    return () => {
      setCreatedTicket(null);
    };
  }, [createdTicket]);

  useEffect(() => {
    if (!user || isStaffRole(user.role)) return;
    let cancelled = false;
    fetchMyTickets({ limit: 50, status: "OPEN" })
      .then((res) => {
        if (!cancelled) {
          setOpenTicketCount(
            res.data.filter((t) => t.status === "OPEN").length
          );
        }
      })
      .catch(() => {
        // ignore check errors; backend will also enforce if configured
      })
      .finally(() => {
        if (!cancelled) setCheckingLimit(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateTicketFormInput, unknown, CreateTicketPayload>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      subject: "",
      message: "",
    },
  });

  function cancelPresetStream() {
    if (!streamCancelRef.current) {
      streamCancelRef.current = true;
      setStreamingField(null);
    }
  }

  useEffect(() => {
    if (!preset) {
      streamedPresetRef.current = null;
      streamCancelRef.current = true;
      setStreamingField(null);
      reset({ subject: "", message: "" });
      return;
    }

    if (
      streamedPresetRef.current === presetKey ||
      isLoading ||
      checkingLimit ||
      !user ||
      isStaffRole(user.role) ||
      openTicketCount >= MAX_OPEN_TICKETS
    ) {
      return;
    }

    streamedPresetRef.current = presetKey;
    streamCancelRef.current = false;
    setCreatedTicket(null);
    reset({ subject: "", message: "" });

    const timers: number[] = [];
    const subjectText = preset.subject;
    const messageText = preset.message;

    let subjectIndex = 0;
    let messageIndex = 0;

    setStreamingField("subject");

    const startMessageStream = () => {
      if (streamCancelRef.current) return;
      setStreamingField("message");

      const typeNextMessageChunk = () => {
        if (streamCancelRef.current) return;
        messageIndex = Math.min(messageIndex + 2, messageText.length);
        setValue("message", messageText.slice(0, messageIndex), {
          shouldValidate: false,
        });

        if (messageIndex < messageText.length) {
          timers.push(window.setTimeout(typeNextMessageChunk, 22));
        } else {
          setStreamingField(null);
        }
      };

      timers.push(window.setTimeout(typeNextMessageChunk, 160));
    };

    const typeNextSubjectChar = () => {
      if (streamCancelRef.current) return;
      subjectIndex += 1;
      setValue("subject", subjectText.slice(0, subjectIndex), {
        shouldValidate: false,
      });

      if (subjectIndex < subjectText.length) {
        timers.push(window.setTimeout(typeNextSubjectChar, 28));
      } else {
        startMessageStream();
      }
    };

    timers.push(window.setTimeout(typeNextSubjectChar, 180));

    return () => {
      streamCancelRef.current = true;
      timers.forEach((id) => window.clearTimeout(id));
      setStreamingField(null);
    };
  }, [preset, presetKey, reset, setValue, isLoading, checkingLimit, user, openTicketCount]);

  async function onSubmit(data: CreateTicketPayload) {
    if (!user) return;
    if (openTicketCount >= MAX_OPEN_TICKETS) {
      setServerError(
        `شما در حال حاضر ${MAX_OPEN_TICKETS} تیکت باز در انتظار پاسخ دارید. لطفاً تا زمان پاسخگویی منشی صبر کنید.`
      );
      return;
    }
    setServerError(null);
    try {
      const ticket = await createSupportTicket(data);
      setCreatedTicket(ticket);
      setOpenTicketCount((prev) => prev + 1);
      reset({ subject: "", message: "" });
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : "ثبت تیکت با خطا مواجه شد. لطفاً مجدداً تلاش کنید."
      );
    }
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  if (isLoading || checkingLimit) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-3xl border border-border bg-card p-8">
        <Loader2 className="size-6 animate-spin text-brand" />
      </div>
    );
  }

  // Must be logged in to submit a ticket so the user can view replies in /dashboard
  if (!user) {
    return (
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <LockKeyhole className="size-6" />
          </span>
          <div>
            <span className="inline-flex rounded-full bg-brand-soft px-3 py-0.5 text-xs font-semibold text-primary">
              نیاز به ورود به حساب کاربری
            </span>
            <h2 className="mt-2.5 text-lg font-extrabold text-foreground sm:text-xl">
              برای ارسال تیکت ابتدا وارد حساب کاربری شوید
            </h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              پاسخ تیم پزشکی و ادامه گفتگو به‌صورت دائمی در{" "}
              <strong className="font-semibold text-foreground">
                پنل کاربری شما
              </strong>{" "}
              نگهداری می‌شود. برای ارسال سوال با شماره موبایل خود وارد شوید.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-11 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground hover:bg-brand-bright"
                )}
              >
                <LogIn className="size-4" />
                <span>ورود یا ثبت‌نام با شماره موبایل</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Staff answer tickets in their panel
  if (isStaffRole(user.role)) {
    const panelHref = getPanelRouteForRole(user.role);
    const panelLabel = getPanelLabelForRole(user.role);
    return (
      <div className="rounded-3xl border border-brand/30 bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
        <div className="flex items-start gap-3.5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <ShieldCheck className="size-6" />
          </span>
          <div>
            <span className="inline-flex rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
              {ROLE_LABELS[user.role]}
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-foreground">
              مدیریت و پاسخ به تیکت‌ها در {panelLabel}
            </h2>
            <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
              شما با نقش {ROLE_LABELS[user.role]} وارد شده‌اید. برای خواندن و
              پاسخ به تیکت‌های مراجعین به {panelLabel} بروید.
            </p>
            <Link
              href={panelHref}
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "mt-5 h-11 rounded-xl px-5 text-sm font-semibold"
              )}
            >
              <LayoutDashboard className="size-4" />
              <span>رفتن به {panelLabel}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (createdTicket) {
    return (
      <div className="rounded-3xl border border-brand/35 bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
        <div className="flex items-start gap-3.5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-status-completed-soft text-status-completed">
            <CheckCircle2 className="size-6" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-foreground sm:text-xl">
              تیکت شما با موفقیت ثبت شد
            </h2>
            <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
              پاسخ تیم کلینیک از طریق پیامک اطلاع‌رسانی شده و به‌صورت کامل در
              پنل کاربری شما قابل مشاهده و ادامه گفتگو خواهد بود.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-brand/25 bg-brand-soft/70 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs text-muted-foreground">شماره تیکت شما</p>
            <p
              dir="ltr"
              className="mt-0.5 font-mono text-lg font-extrabold tracking-wider text-primary"
            >
              {createdTicket.ticketCode}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyCode(createdTicket.ticketCode)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-card px-3.5 py-2 text-xs font-bold text-primary shadow-xs transition-colors hover:bg-brand hover:text-brand-foreground"
          >
            <Copy className="size-3.5" />
            <span>{copied ? "کپی شد" : "کپی کد تیکت"}</span>
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/dashboard/tickets"
            onClick={() => setCreatedTicket(null)}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-11 rounded-xl px-5 text-sm font-semibold"
            )}
          >
            <LayoutDashboard className="size-4" />
            <span>مشاهده گفتگو در تیکت‌های من</span>
          </Link>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setCreatedTicket(null)}
            className="h-11 cursor-pointer rounded-xl"
          >
            ارسال تیکت جدید
          </Button>
        </div>
      </div>
    );
  }

  // Enforce max 3 open tickets per patient to prevent spam
  if (openTicketCount >= MAX_OPEN_TICKETS) {
    return (
      <div className="rounded-3xl border border-status-pending/40 bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-status-pending-soft text-status-pending">
            <AlertCircle className="size-6" />
          </span>
          <div>
            <span className="inline-flex rounded-full bg-status-pending-soft px-3 py-0.5 text-xs font-bold text-status-pending">
              سقف تیکت‌های باز ({openTicketCount} از {MAX_OPEN_TICKETS})
            </span>
            <h2 className="mt-2.5 text-lg font-extrabold text-foreground sm:text-xl">
              لطفاً تا زمان پاسخگویی به تیکت‌های باز خود صبر کنید
            </h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              برای جلوگیری از ثبت درخواست‌های تکراری، هر کاربر هم‌زمان می‌تواند
              حداکثر <strong className="text-foreground">۳ تیکت باز</strong>{" "}
              داشته باشد. پس از پاسخگویی منشی می‌توانید تیکت جدید ثبت کنید یا در
              صورت نیاز، تا ۷ پیام تکمیلی داخل همان تیکت‌های باز ارسال نمایید.
            </p>
            <Link
              href="/dashboard/tickets"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "mt-5 h-11 rounded-xl bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-brand-bright"
              )}
            >
              <LayoutDashboard className="size-4" />
              <span>مشاهده تیکت‌های باز من</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <MessageSquarePlus className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-foreground sm:text-xl">
              ثبت تیکت و ارسال سوال به کلینیک
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              گفتگوی مستقیم با تیم پزشکی و منشی مطب — پاسخ در پنل کاربری شما
              ثبت می‌شود
            </p>
          </div>
        </div>

        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">
          تیکت‌های باز: {openTicketCount} از {MAX_OPEN_TICKETS}
        </span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="space-y-1.5">
          <label
            htmlFor="ticket-subject"
            className="block text-sm font-semibold text-foreground"
          >
            موضوع / عنوان تیکت *
          </label>
          <input
            id="ticket-subject"
            type="text"
            placeholder="مثلاً: سوال درباره جراحی بینی ترمیمی"
            aria-invalid={Boolean(errors.subject)}
            onFocus={cancelPresetStream}
            className={cn(
              "h-11 w-full rounded-xl border bg-background/60 px-3.5 text-sm text-foreground outline-none transition-colors focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
              errors.subject
                ? "border-destructive"
                : streamingField === "subject"
                  ? "border-brand bg-card ring-3 ring-brand/15"
                  : "border-input"
            )}
            {...register("subject")}
          />
          {errors.subject ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.subject.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="ticket-message"
            className="block text-sm font-semibold text-foreground"
          >
            متن سوال یا پیام شما *
          </label>
          <textarea
            id="ticket-message"
            rows={7}
            placeholder="سوال خود را با جزئیات کامل بنویسید تا پاسخ دقیق‌تری دریافت کنید..."
            aria-invalid={Boolean(errors.message)}
            onFocus={cancelPresetStream}
            className={cn(
              "w-full rounded-xl border bg-background/60 p-3.5 text-sm leading-7 text-foreground outline-none transition-colors focus:border-brand focus:bg-card focus:ring-3 focus:ring-brand/15",
              errors.message
                ? "border-destructive"
                : streamingField === "message"
                  ? "border-brand bg-card ring-3 ring-brand/15"
                  : "border-input"
            )}
            {...register("message")}
          />
          {errors.message ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errors.message.message}
            </p>
          ) : null}
        </div>

        {serverError ? (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
          >
            {serverError}
          </div>
        ) : null}

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting || streamingField !== null}
          className="h-12 w-full cursor-pointer rounded-xl text-sm font-semibold shadow-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>در حال ثبت تیکت...</span>
            </>
          ) : streamingField !== null ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>در حال تکمیل خودکار فرم...</span>
            </>
          ) : (
            <>
              <span>ثبت تیکت و ارسال سوال</span>
              <SendHorizontal className="size-4 rotate-180" />
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
