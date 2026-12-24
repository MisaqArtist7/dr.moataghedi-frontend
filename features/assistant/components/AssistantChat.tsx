"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCheck,
  Clock,
  RefreshCw,
  SendHorizontal,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { ApiError } from "@/lib/api-client";
import { SITE_INFO } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import {
  askAssistantTopic,
  fetchAssistantTopics,
} from "../services/assistant.service";
import type { AssistantTopic, ChatMessage } from "../types/assistant.types";

const WELCOME_MESSAGE_TEXT = `سلام! من دستیار هوشمند کلینیک ${SITE_INFO.doctorName} هستم. یکی از سوالات پیشنهادی را انتخاب کنید تا در کادر پیام نوشته شود، سپس دکمه ارسال را بزنید تا پاسخ تاییدشده پزشک را برایتان نمایش دهم.`;

export function AssistantChat() {
  const [topics, setTopics] = useState<AssistantTopic[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [topicsError, setTopicsError] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<AssistantTopic | null>(
    null
  );
  const [typedPrompt, setTypedPrompt] = useState("");
  const [isTypingPrompt, setIsTypingPrompt] = useState(false);
  const [isDelivering, setIsDelivering] = useState(false);
  const [isThinking, setIsThinking] = useState(true);
  const [isStreamingAnswer, setIsStreamingAnswer] = useState(false);

  const typingTimerRef = useRef<number | null>(null);
  const streamTimerRef = useRef<number | null>(null);
  const deliveryTimersRef = useRef<number[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const isBusy = isDelivering || isThinking || isStreamingAnswer;

  useEffect(() => {
    let cancelled = false;
    fetchAssistantTopics()
      .then((data) => {
        if (!cancelled) {
          setTopics(data);
          setTopicsError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setTopicsError(
            err instanceof ApiError
              ? err.message
              : "دریافت لیست سوالات از سرور با خطا مواجه شد."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingTopics(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Clean up typewriter, delivery & streaming timers on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearInterval(typingTimerRef.current);
      }
      if (streamTimerRef.current !== null) {
        window.clearInterval(streamTimerRef.current);
      }
      for (const timerId of deliveryTimersRef.current) {
        window.clearTimeout(timerId);
      }
      deliveryTimersRef.current = [];
    };
  }, []);

  // Auto-scroll to latest chat message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, isThinking]);

  async function handleRetryTopics() {
    setLoadingTopics(true);
    setTopicsError(null);
    try {
      const data = await fetchAssistantTopics();
      setTopics(data);
    } catch (err) {
      setTopicsError(
        err instanceof ApiError
          ? err.message
          : "دریافت لیست سوالات از سرور با خطا مواجه شد."
      );
    } finally {
      setLoadingTopics(false);
    }
  }

  function handleSelectTopic(topic: AssistantTopic) {
    if (isBusy) return;

    if (typingTimerRef.current !== null) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    setSelectedTopic(topic);
    setTypedPrompt("");
    setIsTypingPrompt(true);

    const fullText = topic.title;
    let cursor = 0;

    typingTimerRef.current = window.setInterval(() => {
      cursor += 1;
      setTypedPrompt(fullText.slice(0, cursor));
      if (cursor >= fullText.length) {
        if (typingTimerRef.current !== null) {
          window.clearInterval(typingTimerRef.current);
          typingTimerRef.current = null;
        }
        setIsTypingPrompt(false);
      }
    }, 22);
  }

  function handleClearSelection() {
    if (typingTimerRef.current !== null) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setSelectedTopic(null);
    setTypedPrompt("");
    setIsTypingPrompt(false);
  }

  const canSend =
    Boolean(selectedTopic) &&
    typedPrompt.trim().length > 0 &&
    !isTypingPrompt &&
    !isBusy;

  const streamAssistantReply = useCallback(
    (payload: {
      id?: string;
      text: string;
      ctaLabel?: string | null;
      ctaUrl?: string | null;
    }) => {
      if (streamTimerRef.current !== null) {
        window.clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
      }

      const msgId = payload.id ?? `assistant-${Date.now()}`;
      const fullText = payload.text;
      setIsStreamingAnswer(true);

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== msgId),
        {
          id: msgId,
          sender: "assistant",
          text: "",
          ctaLabel: payload.ctaLabel,
          ctaUrl: payload.ctaUrl,
          isStreaming: true,
        },
      ]);

      let cursor = 0;
      streamTimerRef.current = window.setInterval(() => {
        // Stream 2–3 characters per tick for a smooth, natural AI cadence
        cursor = Math.min(cursor + 2, fullText.length);
        const finished = cursor >= fullText.length;

        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? {
                  ...m,
                  text: fullText.slice(0, cursor),
                  isStreaming: !finished,
                }
              : m
          )
        );

        if (finished) {
          if (streamTimerRef.current !== null) {
            window.clearInterval(streamTimerRef.current);
            streamTimerRef.current = null;
          }
          setIsStreamingAnswer(false);
        }
      }, 18);
    },
    []
  );

  // Initial welcome sequence: 1s thinking state -> stream welcome message
  useEffect(() => {
    const welcomeTimer = window.setTimeout(() => {
      setIsThinking(false);
      streamAssistantReply({
        id: "welcome",
        text: WELCOME_MESSAGE_TEXT,
      });
    }, 1000);

    return () => {
      window.clearTimeout(welcomeTimer);
    };
  }, [streamAssistantReply]);

  function scheduleDeliveryTimeout(fn: () => void, ms: number): Promise<void> {
    return new Promise((resolve) => {
      const id = window.setTimeout(() => {
        fn();
        resolve();
      }, ms);
      deliveryTimersRef.current.push(id);
    });
  }

  async function handleSend(e?: React.FormEvent) {
    e?.preventDefault();
    if (!canSend || !selectedTopic) return;

    const topicToAsk = selectedTopic;
    const userMessageId = `user-${Date.now()}`;

    setMessages((prev) => [
      ...prev,
      {
        id: userMessageId,
        sender: "user",
        text: topicToAsk.title,
        deliveryStatus: "sending",
      },
    ]);

    setSelectedTopic(null);
    setTypedPrompt("");
    setIsDelivering(true);

    // Start API call immediately in background while running delivery status progression
    const answerPromise = askAssistantTopic(topicToAsk.id);

    try {
      // 1s -> single check (sent)
      await scheduleDeliveryTimeout(() => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === userMessageId ? { ...m, deliveryStatus: "sent" } : m
          )
        );
      }, 1000);

      // +1s -> double check (read)
      await scheduleDeliveryTimeout(() => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === userMessageId ? { ...m, deliveryStatus: "read" } : m
          )
        );
      }, 1000);

      setIsDelivering(false);
      setIsThinking(true);

      const [answer] = await Promise.all([
        answerPromise,
        new Promise((resolve) => setTimeout(resolve, 650)),
      ]);
      setIsThinking(false);
      streamAssistantReply({
        text: answer.answer,
        ctaLabel: answer.ctaLabel,
        ctaUrl: answer.ctaUrl,
      });
    } catch (err) {
      setIsDelivering(false);
      setIsThinking(false);
      streamAssistantReply({
        text:
          err instanceof ApiError
            ? err.message
            : "دریافت پاسخ از سرور با خطا مواجه شد. لطفاً مجدداً تلاش کنید.",
      });
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        {/* Right Floating Sidebar (in RTL): Curated Topics Picker */}
        <aside className="flex w-full shrink-0 flex-col rounded-3xl border border-border bg-card p-4 shadow-lg shadow-primary/6 sm:p-5 lg:max-h-[calc(100dvh-7rem)] lg:w-88 xl:w-96">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Sparkles className="size-5" />
            </span>
            <div>
              <h1 className="text-base font-extrabold text-foreground">
                سوالات پیشنهادی
              </h1>
              <p className="text-xs text-muted-foreground">
                انتخاب موضوع و دریافت پاسخ تاییدشده
              </p>
            </div>
          </div>

          {topicsError ? (
            <button
              type="button"
              onClick={() => void handleRetryTopics()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-foreground hover:border-brand/50 hover:text-brand"
            >
              <RefreshCw className="size-3.5" />
              <span>تلاش مجدد</span>
            </button>
          ) : null}
        </div>

        {/* Topics List (Lively bordered cards, internally scrollable) */}
        <div className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto pl-1">
          {loadingTopics ? (
            <div className="space-y-2.5 py-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-2xl bg-muted"
                />
              ))}
            </div>
          ) : topicsError ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-xs leading-6 font-medium text-destructive">
              {topicsError}
            </div>
          ) : topics.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-background/60 p-6 text-center text-xs text-muted-foreground">
              هنوز سوالی ثبت نشده است.
            </div>
          ) : (
            topics.map((topic) => {
              const isSelected = selectedTopic?.id === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleSelectTopic(topic)}
                  className={cn(
                    "group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl border border-r-4 px-3.5 py-2.5 text-right text-xs transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm",
                    isSelected
                      ? "border-brand/60 border-r-brand bg-brand-soft font-bold text-primary shadow-sm"
                      : "border-border/80 border-r-brand/35 bg-background/90 font-semibold text-foreground/90 shadow-xs hover:-translate-x-0.5 hover:border-brand/50 hover:border-r-brand hover:bg-brand-soft/45 hover:text-foreground"
                  )}
                >
                  <span className="leading-6">{topic.title}</span>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Left Main Column (in RTL): Viewport-fitted Chat Thread + Guided Prompt Bar */}
      <section className="flex h-[75dvh] min-h-110 min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm shadow-primary/5 lg:h-[calc(100dvh-7rem)] lg:min-h-120 lg:max-h-185">
        {/* Chat Header */}
        <div className="relative flex shrink-0 items-center justify-between gap-3 overflow-hidden bg-primary px-5 py-4 text-primary-foreground sm:px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -top-10 size-32 rounded-full bg-brand-bright/25 blur-2xl"
          />
          <div className="relative flex items-center gap-3">
            <span className="relative flex size-10 items-center justify-center rounded-2xl border border-primary-foreground/15 bg-primary-foreground/12 text-primary-foreground">
              <Bot className="size-5" />
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-primary bg-brand-bright"
              />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-primary-foreground sm:text-base">
                دستیار هوشمند کلینیک
              </h2>
              <p className="text-xs text-primary-foreground/80">
                پاسخ‌های تاییدشده توسط {SITE_INFO.doctorName}
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="relative inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/20"
          >
            <ArrowRight className="size-3.5" />
            <span>صفحه اصلی</span>
          </Link>
        </div>

        {/* Messages Thread */}
        <div
          className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-muted/55 px-5 py-5 sm:px-6"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in oklch, var(--foreground) 16%, transparent) 1.25px, transparent 1.25px)",
            backgroundSize: "18px 18px",
          }}
        >
          {messages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div
                key={msg.id}
                className={cn(
                  "flex items-start gap-3",
                  isUser ? "flex-row" : "flex-row"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl",
                    isUser
                      ? "bg-primary text-primary-foreground"
                      : "bg-brand-soft text-brand"
                  )}
                >
                  {isUser ? (
                    <UserRound className="size-4" />
                  ) : (
                    <Bot className="size-4" />
                  )}
                </span>

                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7",
                    isUser
                      ? "rounded-tr-sm bg-primary text-primary-foreground shadow-xs"
                      : "rounded-tr-sm border border-border/80 bg-card text-foreground shadow-xs"
                  )}
                >
                  <p
                    className={cn(
                      "whitespace-pre-line",
                      !isUser && "text-justify"
                    )}
                  >
                    {msg.text}
                    {msg.isStreaming ? (
                      <span
                        aria-hidden="true"
                        className="mr-1 inline-block h-4 w-1.5 animate-pulse rounded-xs bg-brand align-middle"
                      />
                    ) : null}
                  </p>

                  {isUser && msg.deliveryStatus ? (
                    <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-primary-foreground/80">
                      {msg.deliveryStatus === "sending" ? (
                        <Clock
                          className="size-3.5 animate-pulse"
                          aria-label="در حال ارسال"
                        />
                      ) : msg.deliveryStatus === "sent" ? (
                        <Check
                          className="size-3.5"
                          aria-label="ارسال شد"
                        />
                      ) : (
                        <CheckCheck
                          className="size-3.5 text-brand-bright"
                          aria-label="خوانده شد"
                        />
                      )}
                    </div>
                  ) : null}

                  {!msg.isStreaming && msg.ctaLabel && msg.ctaUrl ? (
                    <div className="mt-3 border-t border-border/70 pt-3">
                      <Link
                        href={
                          {
                            "/consultation": "/#contact",
                            "/support": "/#contact",
                            "/steps": "/#process",
                            "/process": "/#process",
                            "/care-guide": "/#faq",
                          }[msg.ctaUrl] ?? msg.ctaUrl
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright"
                      >
                        <span>{msg.ctaLabel}</span>
                        <ArrowLeft className="size-3.5" />
                      </Link>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}

          {isThinking ? (
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Bot className="size-4" />
              </span>
              <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-tr-sm border border-border bg-background/80 px-4 py-3 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  <span className="size-1.5 animate-bounce rounded-full bg-brand [animation-delay:-0.3s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-brand [animation-delay:-0.15s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-brand" />
                </span>
                <span>در حال تحلیل و آماده‌سازی پاسخ...</span>
              </div>
            </div>
          ) : null}

          <div ref={chatEndRef} />
        </div>

        {/* Guided Prompt Bar */}
        <form
          onSubmit={handleSend}
          className="border-t border-border bg-background/70 p-4 sm:p-5"
        >
          <div
            className={cn(
              "flex items-center gap-2 rounded-2xl border bg-card p-2 shadow-xs transition-all",
              selectedTopic
                ? "border-brand/60 ring-3 ring-brand/15"
                : "border-border"
            )}
          >
            <input
              type="text"
              readOnly
              value={typedPrompt}
              placeholder="یکی از سوالات پیشنهادی را انتخاب کنید تا اینجا تایپ شود..."
              aria-label="نوار پرامپت دستیار هوشمند"
              className="h-10 flex-1 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-xs placeholder:text-muted-foreground sm:placeholder:text-sm"
            />

            {selectedTopic && !isBusy ? (
              <button
                type="button"
                onClick={handleClearSelection}
                aria-label="پاک کردن سوال انتخاب‌شده"
                className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            ) : null}

            {/* Send Button: non-interactive & hidden/faded until a topic finishes typing into the prompt bar */}
            <button
              type="submit"
              disabled={!canSend}
              aria-label="ارسال سوال"
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition-all duration-200",
                canSend
                  ? "pointer-events-auto scale-100 cursor-pointer bg-brand text-brand-foreground opacity-100 shadow-sm hover:bg-brand-bright"
                  : "pointer-events-none scale-95 bg-muted text-muted-foreground opacity-35"
              )}
            >
              <span>ارسال</span>
              <SendHorizontal className="size-4 rotate-180" />
            </button>
          </div>
        </form>
      </section>
      </div>

      {/* Full-Width Custom Question / Support CTA Section */}
      <section className="rounded-3xl border border-brand/25 bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-primary sm:text-base">
              سوال شما در لیست بالا نبود؟
            </h3>
            <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
              می‌توانید به‌صورت مستقیم با منشی مطب تماس بگیرید و راهنمایی دریافت
              کنید.
            </p>
          </div>
          {/* <Link
            href="/support"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground shadow-xs transition-opacity hover:opacity-90 sm:text-sm"
          >
            <span>ارسال سوال اختصاصی و تماس با مطب</span>
            <ArrowLeft className="size-4" />
          </Link> */}
          <a
            href="tel:+989919393800"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground shadow-xs transition-opacity hover:opacity-90 sm:text-sm"
          >
            <span>تماس مستقیم با مطب</span>
            <ArrowLeft className="size-4" />
          </a>
        </div>
      </section>
    </div>
  );
}
