"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  createAdminFaq,
  deleteAdminFaq,
  fetchAdminFaqs,
  updateAdminFaq,
  type AdminFaqItem,
  type FaqPhase,
} from "../services/panel.service";

const PHASE_LABELS: Record<FaqPhase, string> = {
  BEFORE_SURGERY: "قبل از عمل",
  AFTER_SURGERY: "بعد از عمل",
  GENERAL: "صفحه اصلی (عمومی)",
};

const PHASE_OPTIONS: FaqPhase[] = [
  "BEFORE_SURGERY",
  "AFTER_SURGERY",
  "GENERAL",
];

export function StaffFaqsView() {
  const [faqs, setFaqs] = useState<AdminFaqItem[]>([]);
  const [phaseFilter, setPhaseFilter] = useState<FaqPhase | "">("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<AdminFaqItem | null>(null);
  const [phase, setPhase] = useState<FaqPhase>("BEFORE_SURGERY");
  const [tag, setTag] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function reload() {
    setLoading(true);
    setFeedback(null);
    try {
      const data = await fetchAdminFaqs();
      setFaqs(data);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "دریافت لیست سوالات متداول با خطا مواجه شد.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetchAdminFaqs()
      .then((data) => {
        if (!cancelled) {
          setFaqs(data);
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
                : "دریافت لیست سوالات متداول با خطا مواجه شد.",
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
    setEditingFaq(null);
    setPhase(phaseFilter || "BEFORE_SURGERY");
    setTag("");
    setQuestion("");
    setAnswer("");
    setSortOrder(String(faqs.length));
    setIsPublished(true);
    setModalOpen(true);
  }

  function openEditModal(item: AdminFaqItem) {
    setEditingFaq(item);
    setPhase(item.phase);
    setTag(item.tag ?? item.category?.name ?? "");
    setQuestion(item.question);
    setAnswer(item.answer);
    setSortOrder(String(item.sortOrder));
    setIsPublished(item.isPublished);
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedQuestion = question.trim();
    const trimmedAnswer = answer.trim();
    if (trimmedQuestion.length < 3 || trimmedAnswer.length < 3) {
      setFeedback({
        type: "error",
        text: "عنوان سوال و توضیحات پاسخ باید حداقل ۳ کاراکتر باشند.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const payload = {
        phase,
        tag: tag.trim() ? tag.trim() : null,
        question: trimmedQuestion,
        answer: trimmedAnswer,
        sortOrder: Number(sortOrder) || 0,
        isPublished,
      };

      if (editingFaq) {
        const updated = await updateAdminFaq(editingFaq.id, payload);
        setFaqs((prev) =>
          prev
            .map((f) => (f.id === editingFaq.id ? updated : f))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        setFeedback({ type: "success", text: "سوال متداول بروزرسانی شد." });
      } else {
        const created = await createAdminFaq(payload);
        setFaqs((prev) =>
          [...prev, created].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        setFeedback({
          type: "success",
          text: "سوال متداول جدید ثبت و منتشر شد.",
        });
      }
      setModalOpen(false);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "ذخیره سوال متداول با خطا مواجه شد.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTogglePublished(item: AdminFaqItem) {
    setBusyId(item.id);
    setFeedback(null);
    try {
      const updated = await updateAdminFaq(item.id, {
        isPublished: !item.isPublished,
      });
      setFaqs((prev) => prev.map((f) => (f.id === item.id ? updated : f)));
      setFeedback({
        type: "success",
        text: updated.isPublished
          ? "سوال منتشر شد و در سایت نمایش داده می‌شود."
          : "سوال به حالت پیش‌نویس (مخفی) درآمد.",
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

  async function handleDelete(item: AdminFaqItem) {
    setBusyId(item.id);
    setFeedback(null);
    try {
      await deleteAdminFaq(item.id);
      setFaqs((prev) => prev.filter((f) => f.id !== item.id));
      setFeedback({ type: "success", text: "سوال متداول حذف شد." });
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
  const byPhase = phaseFilter
    ? faqs.filter((f) => f.phase === phaseFilter)
    : faqs;
  const filtered = normalizedQuery
    ? byPhase.filter(
        (f) =>
          f.question.toLowerCase().includes(normalizedQuery) ||
          f.answer.toLowerCase().includes(normalizedQuery) ||
          (f.tag ?? "").toLowerCase().includes(normalizedQuery)
      )
    : byPhase;

  const tabs: Array<{ id: FaqPhase | ""; label: string; count: number }> = [
    { id: "", label: "همه سوالات", count: faqs.length },
    ...PHASE_OPTIONS.map((p) => ({
      id: p,
      label: PHASE_LABELS[p],
      count: faqs.filter((f) => f.phase === p).length,
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Header & Controls (2-row layout: title on top, search & actions below) */}
      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <HelpCircle className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-foreground sm:text-xl">
              مدیریت سوالات متداول و مراقبت‌ها
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              افزودن، ویرایش و حذف سوالات با تگ، عنوان و توضیحات برای صفحات
              مراقبت قبل/بعد از عمل و صفحه اصلی
            </p>
          </div>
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
              placeholder="جستجو سوال، پاسخ یا تگ..."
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
              <span>افزودن سوال متداول</span>
            </button>
          </div>
        </div>
      </div>

      {/* Phase Filter Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {tabs.map((tab) => {
          const active = phaseFilter === tab.id;
          return (
            <button
              key={tab.id || "all-phases"}
              type="button"
              onClick={() => setPhaseFilter(tab.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition-all",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-foreground hover:border-brand/50"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px]",
                  active
                    ? "bg-primary-foreground/15 text-primary-foreground"
                    : "bg-secondary text-primary"
                )}
              >
                {tab.count.toLocaleString("fa-IR")}
              </span>
            </button>
          );
        })}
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

      {/* FAQs List */}
      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-brand" />
            <span>در حال دریافت سوالات متداول...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-background/60 px-6 py-12 text-center">
            <p className="text-sm font-bold text-foreground">
              {faqs.length === 0
                ? "هنوز سوال متداولی در دیتابیس ثبت نشده است"
                : "موردی در این دسته‌بندی یافت نشد"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {faqs.length === 0
                ? "می‌توانید اولین سوال متداول را با تگ و توضیحات دلخواه ثبت کنید تا در سایت نمایش داده شود."
                : "فیلتر یا عبارت جستجو را تغییر دهید."}
            </p>
            {faqs.length === 0 ? (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-5 text-xs font-bold text-brand-foreground hover:bg-brand-bright"
              >
                <Plus className="size-4" />
                <span>افزودن اولین سوال متداول</span>
              </button>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const displayTag = item.tag ?? item.category?.name;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-colors lg:flex-row lg:items-start",
                    item.isPublished
                      ? "border-border bg-background/60"
                      : "border-border/70 bg-muted/40 opacity-80"
                  )}
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {displayTag ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-primary">
                          <Tag className="size-3 text-brand" />
                          <span>{displayTag}</span>
                        </span>
                      ) : null}
                      <span className="rounded-lg bg-secondary px-2 py-0.5 text-[11px] font-bold text-primary">
                        {PHASE_LABELS[item.phase]}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                          item.isPublished
                            ? "bg-status-completed-soft text-status-completed"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        <CheckCircle2 className="size-3" />
                        <span>
                          {item.isPublished ? "منتشرشده" : "پیش‌نویس"}
                        </span>
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        ترتیب: {item.sortOrder.toLocaleString("fa-IR")}
                      </span>
                    </div>

                    <h2 className="text-sm font-extrabold text-foreground sm:text-base">
                      {item.question}
                    </h2>

                    <p className="whitespace-pre-line text-xs leading-6 text-muted-foreground">
                      {item.answer}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleTogglePublished(item)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand/50 hover:text-brand disabled:opacity-50"
                    >
                      {item.isPublished ? (
                        <>
                          <EyeOff className="size-3.5" />
                          <span>مخفی</span>
                        </>
                      ) : (
                        <>
                          <Eye className="size-3.5" />
                          <span>انتشار</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => openEditModal(item)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-brand/30 bg-brand-soft px-3 text-xs font-bold text-primary transition-colors hover:bg-brand hover:text-brand-foreground disabled:opacity-50"
                    >
                      <Pencil className="size-3.5" />
                      <span>ویرایش</span>
                    </button>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleDelete(item)}
                      title="حذف سوال متداول"
                      aria-label={`حذف سوال ${item.question}`}
                      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive transition-colors hover:bg-destructive/20 disabled:opacity-50"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="faq-modal-title"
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
                  id="faq-modal-title"
                  className="text-base font-extrabold text-foreground"
                >
                  {editingFaq
                    ? "ویرایش سوال متداول"
                    : "افزودن سوال متداول جدید"}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  تگ، عنوان سوال و توضیحات پاسخ را وارد کنید تا در بخش انتخاب‌شده
                  نمایش داده شود.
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="faq-phase"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    بخش نمایش <span className="text-destructive">*</span>
                  </label>
                  <select
                    id="faq-phase"
                    value={phase}
                    onChange={(e) => setPhase(e.target.value as FaqPhase)}
                    className="h-11 w-full rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground outline-none focus:border-brand"
                  >
                    {PHASE_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {PHASE_LABELS[p]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="faq-tag"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    تگ / لیبل (اختیاری)
                  </label>
                  <input
                    id="faq-tag"
                    type="text"
                    maxLength={100}
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="مثلاً: داروها و مکمل‌ها، سبک زندگی، روز جراحی"
                    className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-xs text-foreground outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="faq-question"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  عنوان سوال (تایتل) <span className="text-destructive">*</span>
                </label>
                <input
                  id="faq-question"
                  type="text"
                  required
                  minLength={3}
                  maxLength={300}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="مثلاً: چند روز قبل از عمل چه داروهایی را باید قطع کنم؟"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none focus:border-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="faq-answer"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  توضیحات (پاسخ) <span className="text-destructive">*</span>
                </label>
                <textarea
                  id="faq-answer"
                  required
                  minLength={3}
                  rows={5}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="متن کامل پاسخ را اینجا بنویسید..."
                  className="w-full rounded-xl border border-border bg-background p-3.5 text-xs leading-6 text-foreground outline-none focus:border-brand"
                />
              </div>

              <div className="grid items-center gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="faq-sort"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    ترتیب نمایش
                  </label>
                  <input
                    id="faq-sort"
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
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="size-4 accent-brand"
                  />
                  <span>انتشار در سایت</span>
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
                    <HelpCircle className="size-4" />
                  )}
                  <span>
                    {editingFaq ? "ذخیره تغییرات" : "ثبت سوال متداول"}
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
