"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  ImagePlus,
  Images,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createGalleryCategory,
  createGalleryItem,
  deleteGalleryCategory,
  deleteGalleryItem,
  fetchAdminGalleryCategories,
  fetchAdminGalleryItems,
  resolveGalleryImageUrl,
  updateGalleryItem,
  uploadGalleryImage,
  type BackendGalleryCategory,
  type BackendGalleryItem,
} from "@/features/gallery";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { NOSE_TYPE_LABELS, type NoseType } from "@/types/api.types";

type ImageMode = "split" | "combined";

interface GalleryFormState {
  title: string;
  categoryId: string;
  noseType: NoseType | "";
  postOpDuration: string;
  summary: string;
  description: string;
  imageMode: ImageMode;
  beforeImageUrl: string;
  beforeLabel: string;
  afterImageUrl: string;
  afterLabel: string;
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: number;
}

const INITIAL_FORM: GalleryFormState = {
  title: "",
  categoryId: "",
  noseType: "BONY",
  postOpDuration: "",
  summary: "",
  description: "",
  imageMode: "split",
  beforeImageUrl: "",
  beforeLabel: "قبل",
  afterImageUrl: "",
  afterLabel: "بعد",
  isPublished: true,
  isFeatured: true,
  sortOrder: 0,
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("خطا در خواندن فایل تصویر."));
    reader.readAsDataURL(file);
  });
}

export function StaffGalleryView() {
  const [categories, setCategories] = useState<BackendGalleryCategory[]>([]);
  const [items, setItems] = useState<BackendGalleryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Category quick-add state
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  // Form & editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<GalleryFormState>(INITIAL_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<"before" | "after" | null>(
    null
  );

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<BackendGalleryItem | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadInitialData() {
      try {
        const [cats, galleryItems] = await Promise.all([
          fetchAdminGalleryCategories(),
          fetchAdminGalleryItems({ page: 1, limit: 100 }),
        ]);
        if (cancelled) return;
        setCategories(cats);
        setItems(galleryItems);
        setForm((prev) =>
          !prev.categoryId && cats.length > 0
            ? { ...prev, categoryId: cats[0].id }
            : prev
        );
      } catch (err) {
        if (cancelled) return;
        setFeedback({
          type: "error",
          text:
            err instanceof ApiError
              ? err.message
              : "بارگذاری اطلاعات گالری با خطا مواجه شد.",
        });
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void loadInitialData();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (trimmed.length < 2) return;
    setIsCreatingCategory(true);
    setFeedback(null);
    try {
      const created = await createGalleryCategory({
        name: trimmed,
        sortOrder: categories.length,
        isActive: true,
      });
      setCategories((prev) => [...prev, created]);
      setNewCategoryName("");
      setForm((prev) => ({ ...prev, categoryId: created.id }));
      setFeedback({
        type: "success",
        text: `لیبل «${created.name}» با موفقیت اضافه شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "خطا در ایجاد دسته‌بندی جدید.",
      });
    } finally {
      setIsCreatingCategory(false);
    }
  }

  async function handleDeleteCategory(cat: BackendGalleryCategory) {
    setFeedback(null);
    try {
      await deleteGalleryCategory(cat.id);
      setCategories((prev) => {
        const next = prev.filter((c) => c.id !== cat.id);
        setForm((f) =>
          f.categoryId === cat.id
            ? { ...f, categoryId: next[0]?.id ?? "" }
            : f
        );
        return next;
      });
      setFeedback({
        type: "success",
        text: `لیبل «${cat.name}» حذف شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "حذف این لیبل ممکن نیست (ممکن است نمونه کارهایی به آن متصل باشند).",
      });
    }
  }

  async function handleFileSelect(
    slot: "before" | "after",
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFeedback({
        type: "error",
        text: "فرمت تصویر باید JPG، PNG یا WebP باشد.",
      });
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setFeedback({
        type: "error",
        text: "حجم تصویر نباید بیشتر از ۶ مگابایت باشد.",
      });
      return;
    }

    setUploadingSlot(slot);
    setFeedback(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const uploaded = await uploadGalleryImage(dataUrl);
      setForm((prev) =>
        slot === "before"
          ? { ...prev, beforeImageUrl: uploaded.url }
          : { ...prev, afterImageUrl: uploaded.url }
      );
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "آپلود تصویر با خطا مواجه شد.",
      });
    } finally {
      setUploadingSlot(null);
    }
  }

  function startEdit(item: BackendGalleryItem) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      categoryId: item.categoryId,
      noseType: item.noseType ?? "",
      postOpDuration: item.postOpDuration ?? "",
      summary: item.summary,
      description: item.description ?? "",
      imageMode: item.afterImageUrl ? "split" : "combined",
      beforeImageUrl: item.beforeImageUrl,
      beforeLabel: item.beforeLabel || "قبل",
      afterImageUrl: item.afterImageUrl ?? "",
      afterLabel: item.afterLabel || "بعد",
      isPublished: item.isPublished ?? true,
      isFeatured: item.isFeatured ?? false,
      sortOrder: item.sortOrder ?? 0,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm({
      ...INITIAL_FORM,
      categoryId: categories[0]?.id ?? "",
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!form.title.trim() || !form.summary.trim() || !form.categoryId) {
      setFeedback({
        type: "error",
        text: "لطفاً عنوان، لیبل دسته‌بندی و توضیح کوتاه را وارد کنید.",
      });
      return;
    }
    if (!form.beforeImageUrl.trim()) {
      setFeedback({
        type: "error",
        text:
          form.imageMode === "split"
            ? "لطفاً تصویر قبل از عمل را آپلود کنید."
            : "لطفاً تصویر ترکیبی قبل و بعد را آپلود کنید.",
      });
      return;
    }
    if (form.imageMode === "split" && !form.afterImageUrl.trim()) {
      setFeedback({
        type: "error",
        text: "در حالت دو عکس جدا، آپلود تصویر بعد از عمل الزامی است.",
      });
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        categoryId: form.categoryId,
        noseType: form.noseType || null,
        postOpDuration: form.postOpDuration.trim() || null,
        summary: form.summary.trim(),
        description: form.description.trim() || null,
        beforeImageUrl: form.beforeImageUrl.trim(),
        beforeLabel: form.beforeLabel.trim() || "قبل",
        afterImageUrl:
          form.imageMode === "split" ? form.afterImageUrl.trim() : null,
        afterLabel: form.afterLabel.trim() || "بعد",
        isPublished: form.isPublished,
        isFeatured: form.isFeatured,
        sortOrder: Number(form.sortOrder) || 0,
      };

      if (editingId) {
        const updated = await updateGalleryItem(editingId, payload);
        setItems((prev) =>
          prev.map((it) => (it.id === editingId ? updated : it))
        );
        setFeedback({
          type: "success",
          text: "نمونه کار با موفقیت ویرایش شد.",
        });
      } else {
        const created = await createGalleryItem(payload);
        setItems((prev) => [created, ...prev]);
        setFeedback({
          type: "success",
          text: "نمونه کار جدید با موفقیت به گالری اضافه شد.",
        });
      }
      resetForm();
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "ذخیره نمونه کار با خطا مواجه شد.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleTogglePublish(item: BackendGalleryItem) {
    try {
      const updated = await updateGalleryItem(item.id, {
        isPublished: !item.isPublished,
      });
      setItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)));
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "تغییر وضعیت انتشار با خطا مواجه شد.",
      });
    }
  }

  async function handleToggleFeatured(item: BackendGalleryItem) {
    try {
      const updated = await updateGalleryItem(item.id, {
        isFeatured: !item.isFeatured,
      });
      setItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)));
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "تغییر وضعیت نمایش در صفحه اصلی با خطا مواجه شد.",
      });
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setFeedback(null);
    try {
      await deleteGalleryItem(deleteTarget.id);
      setItems((prev) => prev.filter((it) => it.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      setFeedback({
        type: "success",
        text: `نمونه کار «${deleteTarget.title}» حذف شد.`,
      });
      setDeleteTarget(null);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiError ? err.message : "حذف نمونه کار با خطا مواجه شد.",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  const beforePreview = resolveGalleryImageUrl(form.beforeImageUrl);
  const afterPreview = resolveGalleryImageUrl(form.afterImageUrl);

  return (
    <div className="space-y-6">
      {/* Feedback Banner */}
      {feedback ? (
        <div
          role="status"
          className={cn(
            "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold sm:text-sm",
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          )}
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>{feedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer rounded-lg p-1 hover:bg-black/5"
            aria-label="بستن پیام"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      {/* Categories / Labels Manager */}
      <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Tag className="size-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-foreground sm:text-base">
                لیبل‌ها و دسته‌بندی‌های گالری
              </h2>
              <p className="text-xs text-muted-foreground">
                مثلاً: بینی طبیعی، نیمه‌فانتزی، فانتزی، ترمیمی، شکستگی بینی
              </p>
            </div>
          </div>

          <form
            onSubmit={handleCreateCategory}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="نام لیبل جدید (مثلاً: شکستگی بینی)"
              className="h-10 w-56 rounded-xl border border-input bg-background/60 px-3 text-xs text-foreground outline-none focus:border-brand focus:bg-card"
            />
            <Button
              type="submit"
              disabled={isCreatingCategory || newCategoryName.trim().length < 2}
              className="h-10 cursor-pointer rounded-xl bg-brand px-3.5 text-xs font-bold text-brand-foreground hover:bg-brand-bright"
            >
              {isCreatingCategory ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              <span>افزودن لیبل</span>
            </Button>
          </form>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {categories.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              هنوز لیبلی ثبت نشده است. ابتدا یک لیبل (مثلاً «بینی طبیعی») اضافه
              کنید.
            </p>
          ) : (
            categories.map((cat) => (
              <span
                key={cat.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs font-semibold text-foreground"
              >
                <Tag className="size-3 text-brand" />
                <span>{cat.name}</span>
                <button
                  type="button"
                  onClick={() => void handleDeleteCategory(cat)}
                  title="حذف لیبل"
                  className="mr-0.5 cursor-pointer rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))
          )}
        </div>
      </section>

      {/* Create / Edit Gallery Item Form */}
      <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ImagePlus className="size-5 text-brand-bright" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-foreground sm:text-base">
                {editingId ? "ویرایش نمونه کار گالری" : "افزودن نمونه کار جدید"}
              </h2>
              <p className="text-xs text-muted-foreground">
                تصویر قبل و بعد را آپلود کرده و مشخصات عمل را وارد کنید
              </p>
            </div>
          </div>

          {editingId ? (
            <Button
              type="button"
              variant="outline"
              onClick={resetForm}
              className="h-9 cursor-pointer rounded-xl text-xs"
            >
              انصراف از ویرایش
            </Button>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Image Mode Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, imageMode: "split" }))}
              className={cn(
                "cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                form.imageMode === "split"
                  ? "border-brand bg-brand text-brand-foreground"
                  : "border-border bg-secondary/40 text-foreground hover:border-brand/50"
              )}
            >
              دو عکس مجزا (قبل و بعد)
            </button>
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, imageMode: "combined" }))}
              className={cn(
                "cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                form.imageMode === "combined"
                  ? "border-brand bg-brand text-brand-foreground"
                  : "border-border bg-secondary/40 text-foreground hover:border-brand/50"
              )}
            >
              یک عکس ترکیبی آماده
            </button>
          </div>

          {/* Image Upload Boxes */}
          <div
            className={cn(
              "grid gap-4",
              form.imageMode === "split" ? "sm:grid-cols-2" : "sm:grid-cols-1"
            )}
          >
            {/* Before / Combined Image */}
            <div className="space-y-2.5 rounded-2xl border border-dashed border-border bg-secondary/25 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-foreground">
                  {form.imageMode === "split"
                    ? "تصویر قبل از عمل *"
                    : "تصویر ترکیبی قبل و بعد *"}
                </span>
                {form.imageMode === "split" ? (
                  <input
                    type="text"
                    value={form.beforeLabel}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, beforeLabel: e.target.value }))
                    }
                    placeholder="برچسب (مثلاً: قبل)"
                    className="h-7 w-28 rounded-lg border border-input bg-card px-2 text-[11px] text-foreground outline-none focus:border-brand"
                  />
                ) : null}
              </div>

              {beforePreview ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={beforePreview}
                    alt="پیش‌نمایش تصویر"
                    className="size-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, beforeImageUrl: "" }))
                    }
                    className="absolute left-2 top-2 cursor-pointer rounded-lg bg-black/65 p-1.5 text-white hover:bg-destructive"
                    aria-label="حذف تصویر"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ) : null}

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground transition-colors hover:border-brand hover:text-brand">
                {uploadingSlot === "before" ? (
                  <>
                    <Loader2 className="size-4 animate-spin text-brand" />
                    <span>در حال آپلود تصویر...</span>
                  </>
                ) : (
                  <>
                    <Upload className="size-4 text-brand" />
                    <span>
                      {beforePreview ? "تغییر تصویر" : "انتخاب و آپلود تصویر"}
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleFileSelect("before", e)}
                  className="hidden"
                />
              </label>
            </div>

            {/* After Image (Split mode only) */}
            {form.imageMode === "split" ? (
              <div className="space-y-2.5 rounded-2xl border border-dashed border-border bg-secondary/25 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-foreground">
                    تصویر بعد از عمل *
                  </span>
                  <input
                    type="text"
                    value={form.afterLabel}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, afterLabel: e.target.value }))
                    }
                    placeholder="برچسب (مثلاً: بعد)"
                    className="h-7 w-28 rounded-lg border border-input bg-card px-2 text-[11px] text-foreground outline-none focus:border-brand"
                  />
                </div>

                {afterPreview ? (
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={afterPreview}
                      alt="پیش‌نمایش تصویر بعد از عمل"
                      className="size-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({ ...p, afterImageUrl: "" }))
                      }
                      className="absolute left-2 top-2 cursor-pointer rounded-lg bg-black/65 p-1.5 text-white hover:bg-destructive"
                      aria-label="حذف تصویر"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ) : null}

                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground transition-colors hover:border-brand hover:text-brand">
                  {uploadingSlot === "after" ? (
                    <>
                      <Loader2 className="size-4 animate-spin text-brand" />
                      <span>در حال آپلود تصویر...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="size-4 text-brand" />
                      <span>
                        {afterPreview ? "تغییر تصویر" : "انتخاب و آپلود تصویر"}
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleFileSelect("after", e)}
                    className="hidden"
                  />
                </label>
              </div>
            ) : null}
          </div>

          {/* Fields Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-foreground">
                عنوان نمونه کار *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="مثلاً: رینوپلاستی طبیعی — نمای نیم‌رخ"
                className="h-11 w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm text-foreground outline-none focus:border-brand focus:bg-card"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-foreground">
                لیبل / دسته‌بندی *
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, categoryId: e.target.value }))
                }
                className="h-11 w-full rounded-xl border border-input bg-background/60 px-3 text-sm text-foreground outline-none focus:border-brand focus:bg-card"
              >
                <option value="">انتخاب لیبل...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-foreground">
                نوع بینی
              </label>
              <select
                value={form.noseType}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    noseType: e.target.value as NoseType | "",
                  }))
                }
                className="h-11 w-full rounded-xl border border-input bg-background/60 px-3 text-sm text-foreground outline-none focus:border-brand focus:bg-card"
              >
                <option value="">مشخص نشده</option>
                <option value="BONY">{NOSE_TYPE_LABELS.BONY}</option>
                <option value="FLESHY">{NOSE_TYPE_LABELS.FLESHY}</option>
                <option value="COMBINATION">
                  {NOSE_TYPE_LABELS.COMBINATION}
                </option>
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-foreground">
                مدت زمان پس از عمل
              </label>
              <input
                type="text"
                value={form.postOpDuration}
                onChange={(e) =>
                  setForm((p) => ({ ...p, postOpDuration: e.target.value }))
                }
                placeholder="مثلاً: ۵ ماه پس از عمل"
                className="h-11 w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm text-foreground outline-none focus:border-brand focus:bg-card"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-foreground">
                ترتیب نمایش
              </label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    sortOrder: Number(e.target.value) || 0,
                  }))
                }
                className="h-11 w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm text-foreground outline-none focus:border-brand focus:bg-card"
              />
            </div>

            <div className="flex flex-col justify-end gap-2 pb-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isPublished: e.target.checked }))
                  }
                  className="size-4 accent-brand"
                />
                <span>انتشار در گالری سایت</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isFeatured: e.target.checked }))
                  }
                  className="size-4 accent-brand"
                />
                <span>نمایش ویژه در صفحه اصلی</span>
              </label>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-foreground">
                توضیح کوتاه (نمایش روی کارت) *
              </label>
              <textarea
                required
                rows={3}
                value={form.summary}
                onChange={(e) =>
                  setForm((p) => ({ ...p, summary: e.target.value }))
                }
                placeholder="توضیح کوتاه درباره فرم بینی و نتیجه جراحی برای نمایش روی کارت..."
                className="w-full rounded-xl border border-input bg-background/60 p-3.5 text-sm leading-7 text-foreground outline-none focus:border-brand focus:bg-card"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-foreground">
                توضیح تکمیلی (نمایش در مودال جزئیات — اختیاری)
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="جزئیات بیشتر درباره تکنیک عمل، اصلاح انحراف، ضخامت پوست یا روند بهبودی..."
                className="w-full rounded-xl border border-input bg-background/60 p-3.5 text-sm leading-7 text-foreground outline-none focus:border-brand focus:bg-card"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isSaving || uploadingSlot !== null}
              className="h-11 cursor-pointer rounded-xl bg-brand px-6 text-sm font-bold text-brand-foreground shadow-sm hover:bg-brand-bright"
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>در حال ذخیره...</span>
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  <span>
                    {editingId ? "ذخیره تغییرات" : "ثبت نمونه کار در گالری"}
                  </span>
                </>
              )}
            </Button>
          </div>
        </form>
      </section>

      {/* Gallery Items List */}
      <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Images className="size-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-foreground sm:text-base">
                لیست نمونه کارهای ثبت‌شده ({items.length})
              </h2>
              <p className="text-xs text-muted-foreground">
                امکان ویرایش، مخفی‌سازی یا حذف مستقیم هر نمونه کار
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <Loader2 className="size-6 animate-spin text-brand" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
            هنوز نمونه کاری در دیتابیس ثبت نشده است. از فرم بالا اولین نمونه کار
            را اضافه کنید.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const beforeSrc = resolveGalleryImageUrl(item.beforeImageUrl);
              const afterSrc = resolveGalleryImageUrl(item.afterImageUrl);
              return (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background/40 transition-colors hover:border-brand/45"
                >
                  {/* Thumbnail */}
                  {afterSrc ? (
                    <div className="grid aspect-[4/3] grid-cols-2 divide-x divide-x-reverse divide-border bg-secondary">
                      <div className="relative overflow-hidden">
                        {beforeSrc ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={beforeSrc}
                            alt={item.title}
                            className="size-full object-cover"
                          />
                        ) : null}
                        <span className="absolute right-2 top-2 rounded-md bg-primary/85 px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                          {item.beforeLabel || "قبل"}
                        </span>
                      </div>
                      <div className="relative overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={afterSrc}
                          alt={item.title}
                          className="size-full object-cover"
                        />
                        <span className="absolute left-2 top-2 rounded-md bg-brand px-2 py-0.5 text-[10px] font-semibold text-brand-foreground">
                          {item.afterLabel || "بعد"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                      {beforeSrc ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={beforeSrc}
                          alt={item.title}
                          className="size-full object-cover"
                        />
                      ) : null}
                      <span className="absolute right-2 top-2 rounded-md bg-brand px-2 py-0.5 text-[10px] font-semibold text-brand-foreground">
                        قبل و بعد
                      </span>
                    </div>
                  )}

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.category?.name ? (
                          <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                            {item.category.name}
                          </span>
                        ) : null}
                        {item.isFeatured ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                            <Star className="size-3 fill-current" />
                            <span>ویژه</span>
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-bold",
                            item.isPublished
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-secondary text-muted-foreground"
                          )}
                        >
                          {item.isPublished ? "منتشر شده" : "پیش‌نویس"}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-sm font-bold text-foreground">
                        {item.title}
                      </h3>
                      {item.postOpDuration ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="size-3 text-brand" />
                          <span>{item.postOpDuration}</span>
                        </p>
                      ) : null}
                      <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-muted-foreground">
                        {item.summary}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleTogglePublish(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        >
                          {item.isPublished ? (
                            <>
                              <EyeOff className="size-3.5" />
                              <span>مخفی کردن</span>
                            </>
                          ) : (
                            <>
                              <Eye className="size-3.5 text-emerald-600" />
                              <span>انتشار</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleFeatured(item)}
                          title={
                            item.isFeatured
                              ? "حذف از اسلایدر صفحه اصلی"
                              : "افزودن به اسلایدر صفحه اصلی"
                          }
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors hover:bg-secondary",
                            item.isFeatured
                              ? "text-amber-600"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <Star
                            className={cn(
                              "size-3.5",
                              item.isFeatured && "fill-current"
                            )}
                          />
                          <span>ویژه</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:border-brand hover:text-brand"
                        >
                          <Pencil className="size-3.5" />
                          <span>ویرایش</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-destructive/25 bg-destructive/5 px-2.5 py-1 text-xs font-semibold text-destructive transition-colors hover:bg-destructive hover:text-white"
                        >
                          <Trash2 className="size-3.5" />
                          <span>حذف</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Delete Confirmation Modal */}
      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => !isDeleting && setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl"
          >
            <h3 className="text-base font-extrabold text-foreground">
              حذف نمونه کار از گالری
            </h3>
            <p className="mt-2 text-xs leading-6 text-muted-foreground sm:text-sm">
              آیا از حذف «{deleteTarget.title}» مطمئن هستید؟ این مورد بلافاصله
              از صفحه گالری و اسلایدر صفحه اصلی حذف می‌شود.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="h-10 cursor-pointer rounded-xl text-xs"
              >
                انصراف
              </Button>
              <Button
                type="button"
                disabled={isDeleting}
                onClick={() => void confirmDelete()}
                className="h-10 cursor-pointer rounded-xl bg-destructive text-xs font-bold text-white hover:bg-destructive/90"
              >
                {isDeleting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Trash2 className="size-4" />
                )}
                <span>تایید و حذف</span>
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
