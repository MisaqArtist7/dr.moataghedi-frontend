
### Update: Multi-Page Staff Panel with Notification Shortcuts (`2026-12-05`)
- **Routes Added:** `/admin/tickets`, `/admin/consultations`, `/admin/users` (under `app/(panel)/admin/`).
- **Overview (`StaffOverview.tsx`):** Replaced monolithic tabbed admin page on `/admin` & `/secretary` with live actionable notification/shortcut cards («شما X تیکت در انتظار پاسخ دارید» → `/admin/tickets`, «X نوبت مشاوره منتظر تایید است» → `/admin/consultations`, «کاربران و نقش‌ها» → `/admin/users`) plus urgent previews.
- **Categorized Tickets (`StaffTicketsView.tsx`):** Dedicated ticket page with 4 live-counted category tabs (**پاسخ داده نشده `OPEN`**, **پاسخ داده شده `ANSWERED`**, **بسته شده `CLOSED`**, **همه تیکت‌ها**), threaded chat replies, and `CustomSelect` status control.
- **Floating Modern Shell (`PanelShell.tsx`):** Non-fixed floating `rounded-3xl` sidebar + floating `rounded-2xl` header bar with dedicated role-aware links.

### Update: Patient Notification Dashboard, `/dashboard/tickets` & Anti-Spam Ticket Rules (`2026-12-05`)
- **Routes Added:** `/dashboard/tickets` (`app/(panel)/dashboard/tickets/page.tsx`) with dedicated `PatientTicketsPage` categorized into **پاسخ داده شده (`ANSWERED`)**, **باز (`OPEN`)**, **بسته شده (`CLOSED`)**, and **همه تیکت‌ها**.
- **Notification Shortcut Overview (`/dashboard`):** Updated `DashboardPage.tsx` with actionable notification cards (highlighting newly answered tickets → `/dashboard/tickets` and active/confirmed consultations → `/consultation`).
- **Business & Anti-Spam Rules Enforced:**
  - Patients can **only close `ANSWERED` tickets** (`PATCH /tickets/my/:id/close`), never unanswered `OPEN` tickets.
  - Patients can **only delete `CLOSED` tickets** (`DELETE /tickets/my/:id`).
  - Max **3 concurrent `OPEN` tickets** per user enforced on `/support` (`SupportQuestionForm.tsx`) and `/dashboard/tickets`.
  - Max **7 patient messages per ticket** enforced in `PatientTicketsPage.tsx` with live remaining-messages counter.

### Update: Patient Read-Only Profile Page `/dashboard/profile` (`2026-12-05`)
- **Route Added:** `/dashboard/profile` (`app/(panel)/dashboard/profile/page.tsx`) rendering `PatientProfilePage` from `features/dashboard/`.
- **Sidebar & Header Integration (`PanelShell.tsx`):** Added «اطلاعات من» to patient sidebar navigation and linked the sidebar user identity block to `/dashboard/profile`.
- **Read-Only Protection & Support Guidance:** Displays user identity fields (`fullName`, `phone`, `nationalCode`, `email`, `createdAt`, `lastLoginAt`) as locked/read-only cards. Clicking «درخواست تغییر اطلاعات» reveals a notice explaining that direct edits are disabled to prevent medical record/appointment conflicts and directs the user to `/support` or clinic phone numbers (`CLINIC_PHONES`).

### Update: Panel-Style Floating Layout for `/assistant` (`2026-12-05`)
- **Files Updated:** `features/assistant/components/AssistantPage.tsx` and `features/assistant/components/AssistantChat.tsx`.
- **Layout:** Replaced the old top-hero + 12-col grid with a panel-like floating layout (`max-w-7xl`): floating right sidebar for curated topics (`سوالات پیشنهادی`, category pills, panel-style `border-r-4` buttons, `/support` CTA) and a main left column stacking the **پاسخ فوری به سوالات شما** header section directly above the **دستیار هوشمند** chat form.

### Planned Roadmap (Next Session)
1. **One-Time Completion in `/dashboard/profile`:** Allow patients with empty `email` or `nationalCode` to submit them **once** (with valid Iranian national code & email validation); show a confirmation/review prompt ("لطفاً اطلاعات را یک بار بررسی و تایید کنید؛ پس از ثبت نهایی قفل می‌شود") before saving, and once saved, lock them permanently like `fullName`/`phone`, requiring support ticket/call for any future edits.
2. **Separated Consultation & Visit Flows:**
   - Ticket / Phone consultation
   - In-person visit: requires `nationalCode`, **no photo upload**, city selection, appointment date, and clinic location display.
3. **Surgery Booking & Deposit Workflow:**
   - Mandatory pre-op steps/checklist acknowledgment
   - Patient form: age + 3–4 angle photos + lab test upload (clinic imaging sent directly to doctor)
   - Doctor review & approval **first**, then **5,000,000 Toman deposit payment**, then confirmed surgery date
   - Automated SMS reminder system (e.g. 1 day before surgery).


### Update: Dedicated Surgery Process Route `/process` (`2026-12-07`)
- **Route Added:** `/process` (`app/(public)/process/page.tsx`) rendering `SurgeryProcessPage` from `@/features/process`.
- **Header & Footer Navigation (`lib/site-config.ts`):** Updated «مراحل عمل» `href` from `/#process` to `/process` so `HeaderNav` highlights the active route and navigates directly to the dedicated page.
- **Feature Module (`features/process/`):**
  - `types/process.types.ts` — Typed step, highlight, notice, and action link models.
  - `data/process-content.ts` — Complete step-by-step rhinoplasty journey covering:
    1. Minimum & maximum age eligibility (۱۷–۱۸ to ~۶۰–۶۵ years based on growth & general health).
    2. Booking online or in-person consultation directly via `/consultation`.
    3. Pre-op lab tests (CBC, PT/PTT/INR, FBS, BUN/Cr, viral panel, Beta-hCG, ECG).
    4. Medical photography & imaging (explicitly noting that imaging centers recommended by Dr. Moataghedi send photos directly to the doctor—no manual upload needed by the patient).
    5. Surgery day requirements (bringing lab results, photos, national ID, adult companion, and mandatory 8-hour fasting).
    6. Recovery & follow-ups linking to `/care-guide` and `/assistant`.
- **Landing Link (`features/landing/components/ProcessSection.tsx`):** Added CTA button linking from the homepage process overview to `/process`.

### Update: Homepage UI Unification (`2026-12-07`)
- **Files Updated (`features/landing/`):** `data/landing-content.ts`, `HeroSection.tsx`, `FeaturedGallerySection.tsx`, `ServicesSection.tsx`, `AboutDoctorSection.tsx`, `ProcessSection.tsx`, `TestimonialsSection.tsx`, `FaqSection.tsx`, and `ContactCtaSection.tsx`.
- **Visual System Alignment:**
  - Unified section headers across the homepage with icon pill badges (`border-brand/25 bg-brand/10 text-brand`), bold headings, and subtitles matching `/about`, `/process`, and `/care-guide`.
  - Upgraded cards to `rounded-3xl` with multi-color accent palettes (`emerald`, `indigo`, `amber`, `rose`, `sky`, `violet`), hover lift (`hover:-translate-y-0.5`), colored hover shadows, and icon color inversion (`group-hover:bg-*-600 group-hover:text-white`).
  - Removed leading zeros from `JOURNEY_STEPS` (`۱`–`۴`), added step connector line and distinct icons in `ProcessSection.tsx`, added dot-grid overlays on dark `bg-primary` banners, and added clear `whitespace-nowrap` CTAs linking to `/consultation`, `/about`, `/process`, `/care-guide`, and `/assistant`.

### Update: Staff Gallery Management `/admin/gallery` & Live Image Upload (`2026-12-07`)
- **Backend (`dr.moataghedi-backend`):**
  - Enabled `/uploads/` static asset serving and 12MB JSON body limit in `src/main.ts`.
  - Added `POST /api/v1/gallery/upload` (`SUPER_ADMIN`, `SECRETARY`) validating JPG/PNG/WebP up to 6MB and saving under `uploads/gallery/`.
  - Made `slug` auto-generated on category & item creation and allowed `SECRETARY` to delete unused categories.
- **Frontend (`dr.moataghedi-frontend`):**
  - Added `/admin/gallery` (`app/(panel)/admin/gallery/page.tsx`) rendering `StaffGalleryPage` / `StaffGalleryView` (accessible to both `SUPER_ADMIN` and `SECRETARY` via `PanelShell`).
  - Supports category/label creation & deletion, dual-photo (before/after) or single combined photo direct file upload with preview, `title`, `postOpDuration`, `noseType`, `summary`, `isPublished`, `isFeatured`, `sortOrder`, edit, publish toggle, and delete confirmation modal.
  - Connected homepage `FeaturedGallerySection` to live `fetchGalleryItems({ page: 1, limit: 6 })` with graceful fallback.

### Update: Patient Reviews & Satisfaction Survey System (`/admin/reviews` & Homepage) (`2026-12-08`)
- **Backend (`dr.moataghedi-backend`):**
  - Added `PatientReview` model and `ReviewStatus` enum (`PENDING`, `APPROVED`, `REJECTED`) in `prisma/schema.prisma` and applied migration `add_patient_reviews`.
  - Implemented `src/reviews/` (`reviews.module.ts`, `reviews.controller.ts`, `reviews.service.ts`, `reviews.schemas.ts`, `reviews.service.spec.ts`) registered in `AppModule`.
  - Public endpoints: `GET /api/v1/reviews` (approved reviews + summary stats without exposing `phone`), `GET /api/v1/reviews/summary`, and `POST /api/v1/reviews` (saves as `PENDING` with optional `userId` link).
  - Staff endpoints (`SUPER_ADMIN`, `SECRETARY`): `GET /api/v1/reviews/admin`, `POST /api/v1/reviews/admin`, `PATCH /api/v1/reviews/admin/:id`, `DELETE /api/v1/reviews/admin/:id`.
  - Seeded 3 initial approved reviews in `prisma/seed.mjs`.
- **Frontend (`dr.moataghedi-frontend`):**
  - Added Feature-Based module `features/reviews/` (`types/reviews.types.ts`, `services/reviews.service.ts`, `components/ReviewSubmissionModal.tsx`, `index.ts`).
  - Updated homepage `TestimonialsSection.tsx` to load live approved reviews and satisfaction stats (`averageRating`, `totalApproved`, `recommendPercentage`) with graceful fallback, display clinic replies, and provide a «ثبت نظر و تجربه شما» modal form.
  - Added `/admin/reviews` (`app/(panel)/admin/reviews/page.tsx`) rendering `StaffReviewsPage` / `StaffReviewsView` with status filters, search, approve/reject, featured toggle, inline clinic reply editor, manual review creation, and delete.
