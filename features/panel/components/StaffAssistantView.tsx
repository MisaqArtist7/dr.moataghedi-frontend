"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MousePointerClick,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  createAdminAssistantTopic,
  deleteAdminAssistantTopic,
  fetchAdminAssistantTopics,
  updateAdminAssistantTopic,
  type AdminAssistantTopic,
} from "../services/panel.service";

export function StaffAssistantView() {
  const [topics, setTopics] = useState<AdminAssistantTopic[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<AdminAssistantTopic | null>(
    null
  );
  const [title, setTitle] = useState("");
  const [answer, setAnswer] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function reload() {
    setLoading(true);
    setFeedback(null);
    try {
      const data = await fetchAdminAssistantTopics();
      setTopics(data);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "دریافت لیست سوالات دستیار هوشمند با خطا مواجه شد.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetchAdminAssistantTopics()
      .then((data) => {
        if (!cancelled) {
          setTopics(data);
          setFeedback(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFeedback({
            type: "error",
            text:
              err instanceof ApiError
                ? err.message
                : "دریافت لیست سوالات دستیار هوشمند با خطا مواجه شد.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        setModalOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, submitting]);

  function openCreateModal() {
    setEditingTopic(null);
    setTitle("");
    setAnswer("");
    setSortOrder(String(topics.length));
    setCtaLabel("");
    setCtaUrl("");
    setIsActive(true);
    setModalOpen(true);
  }

  function openEditModal(topic: AdminAssistantTopic) {
    setEditingTopic(topic);
    setTitle(topic.title);
    setAnswer(topic.answer);
    setSortOrder(String(topic.sortOrder));
    setCtaLabel(topic.ctaLabel ?? "");
    setCtaUrl(topic.ctaUrl ?? "");
    setIsActive(topic.isActive);
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedAnswer = answer.trim();
    if (trimmedTitle.length < 2 || trimmedAnswer.length < 2) {
      setFeedback({
        type: "error",
        text: "متن سوال و پاسخ باید حداقل ۲ کاراکتر باشند.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const payload = {
        title: trimmedTitle,
        answer: trimmedAnswer,
        sortOrder: Number(sortOrder) || 0,
        ctaLabel: ctaLabel.trim() ? ctaLabel.trim() : null,
        ctaUrl: ctaUrl.trim() ? ctaUrl.trim() : null,
        isActive,
      };

      if (editingTopic) {
        const updated = await updateAdminAssistantTopic(
          editingTopic.id,
          payload
        );
        setTopics((prev) =>
          prev
            .map((t) => (t.id === editingTopic.id ? updated : t))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        setFeedback({ type: "success", text: "سوال و پاسخ بروزرسانی شد." });
      } else {
        const created = await createAdminAssistantTopic(payload);
        setTopics((prev) =>
          [...prev, created].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        setFeedback({
          type: "success",
          text: "سوال جدید با موفقیت به دستیار هوشمند اضافه شد.",
        });
      }
      setModalOpen(false);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "ذخیره سوال با خطا مواجه شد. لطفاً مقادیر را بررسی کنید.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(topic: AdminAssistantTopic) {
    setBusyId(topic.id);
    setFeedback(null);
    try {
      const updated = await updateAdminAssistantTopic(topic.id, {
        isActive: !topic.isActive,
      });
      setTopics((prev) =>
        prev.map((t) => (t.id === topic.id ? updated : t))
      );
      setFeedback({
        type: "success",
        text: updated.isActive
          ? "سوال فعال شد و در صفحه دستیار نمایش داده می‌شود."
          : "سوال غیرفعال شد.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در تغییر وضعیت.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(topic: AdminAssistantTopic) {
    setBusyId(topic.id);
    setFeedback(null);
    try {
      await deleteAdminAssistantTopic(topic.id);
      setTopics((prev) => prev.filter((t) => t.id !== topic.id));
      setFeedback({ type: "success", text: "سوال با موفقیت حذف شد." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof ApiError ? err.message : "خطا در حذف سوال.",
      });
    } finally {
      setBusyId(null);
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = normalizedQuery
    ? topics.filter(
        (t) =>
          t.title.toLowerCase().includes(normalizedQuery) ||
          t.answer.toLowerCase().includes(normalizedQuery)
      )
    : topics;

  const activeCount = topics.filter((t) => t.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header & Controls (2-row layout: title on top, search & actions below) */}
      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <Sparkles className="size-5" />
            </span>
            <div>
              <h1 className="text-lg font-extrabold text-foreground sm:text-xl">
                مدیریت سوالات دستیار هوشمند
              </h1>
              <p className="mt-0.5 text-xs text-muted-foreground">
                افزودن، ویرایش و حذف سوالات پیشنهادی و پاسخ‌های تاییدشده پزشک
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <span>
              {activeCount.toLocaleString("fa-IR")} سوال فعال از{" "}
              {topics.length.toLocaleString("fa-IR")}
            </span>
          </span>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو در سوال یا پاسخ..."
              className="h-10 w-full rounded-xl border border-border bg-background pl-3 pr-9 text-xs text-foreground outline-none focus:border-brand"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void reload()}
              disabled={loading}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 hover:text-brand disabled:opacity-50"
            >
              <RefreshCw className={cn("size-4", loading && "animate-spin")} />
              <span>بروزرسانی</span>
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 text-xs font-bold text-brand-foreground shadow-xs transition-colors hover:bg-brand-bright"
            >
              <Plus className="size-4" />
              <span>افزودن سوال جدید</span>
            </button>
          </div>
        </div>
      </div>

      {feedback ? (
        <div
          role="status"
          className={cn(
            "rounded-2xl border px-4 py-3 text-xs font-semibold",
            feedback.type === "success"
              ? "border-brand/30 bg-brand-soft text-primary"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          )}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Topics List */}
      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-brand" />
            <span>در حال دریافت سوالات...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-background/60 px-6 py-12 text-center">
            <p className="text-sm font-bold text-foreground">
              {topics.length === 0
                ? "هنوز سوالی برای دستیار هوشمند ثبت نشده است"
                : "موردی مطابق جستجوی شما یافت نشد"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {topics.length === 0
                ? "اولین سوال و پاسخ را اضافه کنید تا بلافاصله در صفحه دستیار هوشمند نمایش داده شود."
                : "عبارت جستجو را تغییر دهید یا پاک کنید."}
            </p>
            {topics.length === 0 ? (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground hover:bg-brand-bright"
              >
                <Plus className="size-4" />
                <span>افزودن اولین سوال</span>
              </button>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((topic) => (
              <div
                key={topic.id}
                className={cn(
                  "flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-colors lg:flex-row lg:items-start",
                  topic.isActive
                    ? "border-border bg-background/60"
                    : "border-border/70 bg-muted/40 opacity-80"
                )}
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-secondary px-2 py-0.5 text-[11px] font-bold text-primary">
                      ترتیب {topic.sortOrder.toLocaleString("fa-IR")}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                        topic.isActive
                          ? "bg-status-completed-soft text-status-completed"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      <CheckCircle2 className="size-3" />
                      <span>{topic.isActive ? "فعال" : "غیرفعال"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-primary">
                      <MousePointerClick className="size-3 text-brand" />
                      <span>
                        {topic.clickCount.toLocaleString("fa-IR")} بازدید
                      </span>
                    </span>
                  </div>

                  <h2 className="text-sm font-extrabold text-foreground sm:text-base">
                    {topic.title}
                  </h2>

                  <p className="whitespace-pre-line text-xs leading-6 text-muted-foreground">
                    {topic.answer}
                  </p>

                  {topic.ctaLabel && topic.ctaUrl ? (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-brand/25 bg-brand-soft/50 px-3 py-1.5 text-[11px] font-semibold text-primary">
                      <span>دکمه اقدام: {topic.ctaLabel}</span>
                      <span dir="ltr" className="font-mono text-brand">
                        ({topic.ctaUrl})
                      </span>
                    </div>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === topic.id}
                    onClick={() => void handleToggleActive(topic)}
                    title={topic.isActive ? "غیرفعال کردن" : "فعال کردن"}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 hover:text-brand disabled:opacity-50"
                  >
                    {topic.isActive ? (
                      <>
                        <EyeOff className="size-3.5" />
                        <span>غیرفعال</span>
                      </>
                    ) : (
                      <>
                        <Eye className="size-3.5" />
                        <span>فعال</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === topic.id}
                    onClick={() => openEditModal(topic)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-brand/30 bg-brand-soft px-3 text-xs font-bold text-primary transition-colors hover:bg-brand hover:text-brand-foreground disabled:opacity-50"
                  >
                    <Pencil className="size-3.5" />
                    <span>ویرایش</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyId === topic.id}
                    onClick={() => void handleDelete(topic)}
                    title="حذف سوال"
                    aria-label={`حذف سوال ${topic.title}`}
                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="assistant-topic-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => {
            if (!submitting) setModalOpen(false);
          }}
        >
          <div
            className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2
                  id="assistant-topic-modal-title"
                  className="text-base font-extrabold text-foreground"
                >
                  {editingTopic
                    ? "ویرایش سوال دستیار هوشمند"
                    : "افزودن سوال جدید به دستیار هوشمند"}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  این سوال و پاسخ مستقیم در دیتابیس ذخیره و برای بیماران نمایش
                  داده می‌شود.
                </p>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setModalOpen(false)}
                aria-label="بستن"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="mt-5 space-y-4"
            >
              <div>
                <label
                  htmlFor="topic-title"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  متن سوال پیشنهادی <span className="text-destructive">*</span>
                </label>
                <input
                  id="topic-title"
                  type="text"
                  required
                  minLength={2}
                  maxLength={200}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثلاً: هزینه جراحی زیبایی بینی در سال جاری چقدر است؟"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none focus:border-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="topic-answer"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  پاسخ دستیار <span className="text-destructive">*</span>
                </label>
                <textarea
                  id="topic-answer"
                  required
                  minLength={2}
                  rows={5}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="پاسخ دقیق و تاییدشده پزشک را اینجا بنویسید..."
                  className="w-full rounded-xl border border-border bg-background p-3.5 text-xs leading-6 text-foreground outline-none focus:border-brand"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="topic-cta-label"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    متن دکمه زیر پاسخ (اختیاری)
                  </label>
                  <input
                    id="topic-cta-label"
                    type="text"
                    maxLength={100}
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    placeholder="مثلاً: رزرو نوبت مشاوره"
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label
                    htmlFor="topic-cta-url"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    لینک دکمه (اختیاری)
                  </label>
                  <input
                    id="topic-cta-url"
                    type="text"
                    maxLength={300}
                    dir="ltr"
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                    placeholder="/consultation"
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid items-center gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="topic-sort"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    ترتیب نمایش
                  </label>
                  <input
                    id="topic-sort"
                    type="number"
                    dir="ltr"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus:border-brand"
                  />
                </div>

                <label className="mt-5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="size-4 accent-brand"
                  />
                  <span>نمایش در صفحه دستیار هوشمند</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setModalOpen(false)}
                  className="h-10 cursor-pointer rounded-xl border border-border bg-background px-4 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground shadow-sm hover:bg-brand-bright disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Sparkles className="size-4" />
                  )}
                  <span>
                    {editingTopic ? "ذخیره تغییرات" : "ثبت سوال در دستیار"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
