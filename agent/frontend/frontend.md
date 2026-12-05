# Frontend Architecture & Implementation Log — Dr. Moataghedi

> **Purpose:** This file is the **frontend living document** maintained by the frontend agent.
> It defines the frontend's **Feature-Based Architecture** and tracks every implemented feature/page in detail:
> - Exact routes, files, and folder structure
> - Libraries & architectural patterns used
> - **Why** each choice was made and **what specific problems it prevents**
> - Alignment with the backend specification in `agent/documentation.md`

---

## 1. Tech Stack & Current Baseline

- **Status:** Public Rhinoplasty Landing Page (`/`) implemented as the initial `landing` feature; ready for backend specification in `agent/documentation.md` to build auth, appointments, gallery, and patient portal features.
- **Core Stack:**
  - **Next.js `16.5.0`** (App Router + Turbopack, `cacheComponents: true`, `partialPrefetching: true` in `next.config.ts`)
  - **React `19.3.1`** + **TypeScript `5`** (`strict: true`, path alias `@/*` → `./*`)
  - **Tailwind CSS `4.3.3`** (`@tailwindcss/turbopack`, `tw-animate-css`)
  - **Typography & Direction:** `lang="fa" dir="rtl"` with `Vazirmatn` (`next/font/google`, weights 300–800) mapped to `--font-sans`
  - **Theme Tokens:** Extracted directly from `public/logo.png` into shadcn CSS variables in `app/globals.css` (`--primary: #002038` deep brand navy, `--brand: #008890` & `--brand-bright: #00b0a8` medical teal, `--brand-soft: #dcf2f2`, `--background: #eaf1f4` cool mist canvas for clear separation against pure white `--card: #ffffff` cards & header, with full `.dark` counterparts). Zero hardcoded colors in components.
  - **shadcn (`base-nova`)** on `@base-ui/react` + `lucide-react` (`components.json`, `components/ui/button.tsx`)
  - **Forms & Validation:** `react-hook-form` + `zod` v4 + `@hookform/resolvers`
  - **Utilities:** `lib/utils.ts` (`cn` helper)
  - **Package Manager:** `pnpm`
- **Why this baseline:** Standardizing on `react-hook-form` + `zod` + `shadcn` (`@base-ui/react`) and semantic CSS theme tokens from the start ensures type-safe form validation, consistent RTL Persian typography, and accessible UI primitives across all upcoming features, preventing fragmented form logic and styling drift.

---

## 2. Frontend Feature-Based Architecture

```text
dr.moataghedi-frontend/
├── agent/
│   ├── documentation.md          # Backend & project specification (source of truth for APIs & flows)
│   └── frontend.md               # THIS FILE: Frontend architecture & living implementation log
│
├── app/                          # Next.js App Router (THIN routing layer ONLY)
│   ├── (auth)/                   # Auth route group (login, register, ...)
│   ├── (public)/                 # Public routes
│   ├── (dashboard)/              # Authenticated/protected routes
│   ├── layout.tsx                # Root layout
│   ├── globals.css               # Tailwind v4 global styles
│   └── page.tsx                  # Entry route (delegates to features/)
│
├── features/                     # Self-contained business features
│   └── <feature-name>/           # e.g. auth, appointments, patients, profile
│       ├── components/           # Feature-specific UI components
│       ├── hooks/                # Feature-specific hooks
│       ├── services/             # Backend API calls for this feature
│       ├── schemas/              # Zod validation schemas
│       ├── types/                # TypeScript types & backend DTOs
│       ├── utils/                # Feature-specific helpers
│       └── index.ts              # Public barrel export (ONLY import entry point from outside)
│
├── components/
│   ├── ui/                       # shadcn / Base UI primitives
│   └── shared/                   # Shared cross-feature UI (Navbar, Sidebar, Footer, ...)
│
├── lib/                          # Core utilities (utils.ts, api-client.ts, constants.ts)
├── hooks/                        # Truly global hooks
├── types/                        # Truly global shared types
└── public/                       # Static assets
```

### Key Architectural Rules
1. **Thin `app/` layer:** Routes in `app/` only handle routing, layouts, metadata, and composing components from `features/<feature-name>`. No business logic or API calls directly in `app/`.
2. **Strict Feature Isolation:** External imports must go through `@/features/<feature-name>` (`index.ts`) — never deep-import internal feature files. Only create subfolders inside a feature when needed.
3. **RSC by Default:** Keep components as Server Components by default; add `"use client"` only at the lowest interactive leaf. Respect Next.js 16 `cacheComponents: true` rules.
4. **Schema-Driven Forms:** All forms use `react-hook-form` + `@hookform/resolvers/zod` with schemas in `features/<feature-name>/schemas/`.
5. **Backend Sync:** Every API service, DTO type, and route must match the contracts in `agent/documentation.md`.

---

## 3. Implemented Features & Pages

### Shared Public Shell (`app/(public)/layout.tsx` + `components/shared/`)
- **Date / Status:** 2026-12-03 — Implemented
- **Route Group:** `app/(public)/layout.tsx` wraps all public routes (`/` and `/care-guide`, plus future public pages) with a persistent header, footer, and Speed Dial without forcing them onto future `(auth)` or `(dashboard)` route groups.
- **Shared Modules:**
  - `lib/env.ts` + `.env.local` / `.env.production` / `.env.example` (`.gitignore` updated with `!.env.example`) — Typed environment configuration aligned with `agent/backend/backend.md` (`NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1`, `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, `NEXT_PUBLIC_APP_ENV`, and optional server-only `INTERNAL_API_URL`). Prevents hardcoded API URLs and keeps secrets/local overrides out of Git while committing `.env.example`.
  - `types/api.types.ts` + `lib/api-client.ts` — Unified backend response envelope types (`ApiSuccessResponse`, `ApiErrorResponse`, `PaginationMeta`, shared enums `UserRole`, `NoseType`, `ConsultationType`, `ConsultationStatus`, `PhotoAngle`, `AuthUser`) and cookie-first `apiClient` (`credentials: "include"`, never `localStorage`) with deduplicated single silent `POST /auth/refresh` on `401` and typed `ApiError`. Prevents token leakage to JS and concurrent refresh-token rotation races.
  - `lib/site-config.ts` — Single source of truth for `SITE_INFO` (Dr. Babak Moataghedi's real credentials, Tehran Zafar clinic address, clinic coordinates, embedded map URL, and direct deep-links for Neshan, Balad, and Google Maps), `CLINIC_SCHEDULE` (Sat–Thu 17:00–21:00), `SITE_NAV_ITEMS`, and `FLOATING_CONTACT_CHANNELS`.
  - `components/shared/SiteHeader.tsx` + `components/shared/HeaderNav.tsx` + `components/shared/HeaderAuthActions.tsx` + `components/shared/ThemeToggle.tsx` + `components/shared/MobileMenu.tsx` — Persistent sticky header with light/dark logo (`logo.png` / `logo-white.png`), Lucide nav icons, `usePathname()` active state, Dark/Light `ThemeToggle` (backed by zero-FOUC inline script in `app/layout.tsx` + `localStorage`), and a user dropdown menu (`پنل کاربری` + `خروج از سیستم`) when signed in.
  - `components/shared/SiteFooter.tsx` + `components/shared/ScrollToTopButton.tsx` — Persistent deep-navy (`bg-primary` light / `dark:bg-card` dark) footer with `logo-white.png` and smooth scroll-to-top button.
  - `components/ui/custom-select.tsx` — Reusable RTL custom dropdown select (`listbox`/`option`, Escape & outside-click close, balanced padding between label and `ChevronDown`, `Check` indicator on selected option, 100% shadcn CSS variables) replacing all native browser `<select>` elements across `StaffPanelWorkspace` and `ConsultationForm`.
  - `components/shared/ErrorPageShell.tsx` + Next.js 16 native error pages (`app/not-found.tsx` `404`, `app/error.tsx` `500`, `app/global-error.tsx`, `app/forbidden.tsx` `403`, `app/unauthorized.tsx` `401`, with `experimental.authInterrupts: true` in `next.config.ts`) — Cohesive dark/light branded error pages using Next.js 16 `{ error: unknown; retry: () => void }` signature and Server Components for `404`/`403`/`401` to avoid shipping unnecessary client JS.
  - `components/shared/FloatingContactDial.tsx` + `components/shared/FloatingAssistantButton.tsx` — Persistent bottom-left Phone Speed Dial FAB + persistent bottom-right Smart Assistant floating button (`/assistant`, auto-hidden when already on `/assistant`).
- **Architecture Decisions & Problems Prevented:**
  - **Decision:** Extract Header, Footer, and Speed Dial out of `features/landing/` into `components/shared/` and mount them once in `app/(public)/layout.tsx`.
  - **Problem Prevented:** Eliminates duplicated navigation/footer code across pages, keeps the chrome mounted smoothly without flicker when switching between `/` and `/care-guide`, and isolates public chrome from future `(auth)` / `(dashboard)` layouts.

### Feature: `landing` (Rhinoplasty Public Home Page)
- **Date / Status:** 2026-12-03 — Implemented (Static MVP, ready for future backend wiring)
- **Routes:** `/` (`app/(public)/page.tsx` — thin Server Component importing only `LandingPage` from `@/features/landing`)
- **Global Layout & Styling Updates:**
  - `app/layout.tsx` — Configured `lang="fa" dir="rtl"`, `Vazirmatn` Google Font (`--font-vazirmatn`), and Persian SEO metadata for Dr. Moataghedi Rhinoplasty Clinic.
  - `app/globals.css` — Defined shadcn semantic CSS variables extracted from `public/logo.png` (`--primary: #002038`, `--brand: #008890`, `--brand-bright: #00b0a8`, `--brand-soft: #dcf2f2`, `--background: #eaf1f4`, `--card: #ffffff`, plus `.dark` tokens) and mapped `--font-sans` to `Vazirmatn`.
- **Brand Assets Integrated (`public/`):**
  - `public/logo.png` & `public/logo-white.png` (`2048×768`) — Rendered via `next/image` in `LandingHeader` (light/dark switch), `ContactCtaSection`, and `LandingFooter` (on `bg-primary`).
  - `public/dr.moataghedi.png` (`1254×1254`) — Rendered via `next/image` (`fill`, `priority`) inside the framed portrait showcase card in `HeroSection`.
- **Feature Directory:** `features/landing/`
  - `types/landing.types.ts` — TypeScript interfaces (`NavItem`, `StatItem`, `ServiceItem`, `DoctorHighlight`, `JourneyStep`, `TestimonialItem`, `FaqItem`) designed to cleanly map to future backend DTOs.
  - `data/landing-content.ts` — Centralized Persian clinic copy, rhinoplasty styles (Natural, Semi-Fantasy, Revision, Septorhinoplasty), surgical journey, testimonials, FAQs, and clinic contact info.
  - `components/HeroSection.tsx` — Editorial RTL hero section with trust metrics and Dr. Moataghedi's framed portrait showcase card.
  - `components/FeaturedGallerySection.tsx` — Visual before/after results showcase strip directly on the homepage featuring 3 real clinic pairs (`3+4`, `5+6`, `8+7`) with direct link to `/gallery`.
  - `components/ServicesSection.tsx` — Visual 3-portrait editorial clinic banner + 4 signature rhinoplasty procedure cards.
  - `components/AboutDoctorSection.tsx` — Surgeon philosophy and 4 medical highlight cards.
  - `components/ProcessSection.tsx` — 4-step patient journey from consultation to recovery.
  - `components/TestimonialsSection.tsx` — Patient stories + before/after gallery placeholder badge.
  - `components/FaqSection.tsx` + `components/FaqAccordion.tsx` — RSC section wrapper with a minimal `"use client"` accordion leaf.
  - `components/ContactCtaSection.tsx` — High-contrast consultation & clinic contact banner.
  - `components/LandingPage.tsx` — Composes all landing sections (chrome is provided by `app/(public)/layout.tsx`).
  - `index.ts` — Public barrel exporting only `LandingPage`.
- **Libraries & Patterns Used:**
  - Next.js 16 App Router Server Components + minimal `"use client"` leaves (`MobileMenu`, `FaqAccordion`).
  - `lucide-react` icons, `buttonVariants` from `@/components/ui/button`, `cn` from `@/lib/utils`, Tailwind CSS v4 semantic theme tokens.
- **Architecture Decisions & Problems Prevented:**
  - **Decision:** Keep `app/page.tsx` strictly thin and isolate all landing UI/data/types inside `features/landing/` with a single `index.ts` barrel export.
  - **Problem Prevented:** Prevents route bloat and cross-feature coupling as auth, booking, and gallery features are added later.
  - **Decision:** Restrict `"use client"` strictly to `MobileMenu.tsx`, `FaqAccordion.tsx`, and `FloatingContactDial.tsx`, and use `buttonVariants()` on `<a>` elements instead of wrapping links in client button components.
  - **Problem Prevented:** Minimizes client JS bundle size, avoids hydration overhead, and keeps `/` 100% static-prerenderable under Next.js 16 `cacheComponents: true`.
  - **Decision:** Keep all colors strictly inside shadcn CSS variables in `app/globals.css` (`--primary`, `--brand`, `--brand-bright`, `--brand-soft`, `--background`, `--card`, `--border`, etc.) with zero hardcoded hex or raw Tailwind color classes in components.
  - **Problem Prevented:** Prevents color drift across features, guarantees full alignment with the Dr. Motaghedi logo palette, and enables seamless dark-mode or future rebranding from a single file.
- **Backend Endpoints Consumed (from `agent/documentation.md`):**
  - None yet (static MVP until backend is built).
- **Notes / Follow-ups:**
  - Replace placeholder clinic phone/address in `features/landing/data/landing-content.ts` when finalized.
  - Wire consultation CTA buttons, login/patient portal button, and before/after gallery once backend endpoints are documented in `agent/documentation.md`.

### Feature: `care-guide` (Pre-Op & Post-Op Rhinoplasty Q&A Page)
- **Date / Status:** 2026-12-03 — Implemented (Static MVP, ready for future CMS/backend API)
- **Routes:** `/care-guide` (`app/(public)/care-guide/page.tsx` — thin Server Component with SEO metadata importing `CareGuidePage` from `@/features/care-guide`)
- **Feature Directory:** `features/care-guide/`
  - `types/care-guide.types.ts` — `CarePhase` (`"before" | "after"`), `CareQaItem`, `CarePhaseContent`.
  - `data/care-guide-content.ts` — Structured Persian Q&A and 3 golden tips for both Pre-Op (`before`, 6 Q&As) and Post-Op (`after`, 6 Q&As) rhinoplasty care.
  - `components/CareGuideTabs.tsx` — `"use client"` interactive two-option phase switcher (`role="tablist"` / `role="tab"` / `role="tabpanel"`), golden tips summary card, and categorized Q&A accordion.
  - `components/CareGuidePage.tsx` — Server Component layout with logo top bar, back-to-home navigation, page header, `<CareGuideTabs />`, and consultation CTA banner.
  - `index.ts` — Public barrel exporting only `CareGuidePage`.
- **Libraries & Patterns Used:**
  - Next.js App Router (`next/link`, `next/image`, Route `Metadata`), RSC layout with a single `"use client"` leaf (`CareGuideTabs`), `lucide-react` icons, `buttonVariants`, and 100% shadcn CSS variables (zero hardcoded colors).
- **Architecture Decisions & Problems Prevented:**
  - **Decision:** Isolated Pre-Op / Post-Op care guide into its own `features/care-guide/` feature module instead of cramming it into `features/landing/`, and linked to it from `NAV_ITEMS` via `next/link`.
  - **Problem Prevented:** Keeps the landing page focused and fast while giving patients a dedicated, shareable, SEO-indexed `/care-guide` URL that can later pull dynamic Q&As from the backend without refactoring the landing feature.
  - **Decision:** Used semantic ARIA tablist/tabpanel roles and reset the open accordion item to the first question whenever switching phases.
  - **Problem Prevented:** Prevents stale accordion state across tab switches and ensures full keyboard/screen-reader accessibility.
- **Backend Endpoints Consumed (from `agent/documentation.md`):**
  - None yet (static MVP until backend CMS/FAQ endpoints are defined).

### Feature: `auth` (Unified Passwordless OTP Login / Auto-Register — Backend Connected)
- **Date / Status:** 2026-12-04 — Unified single-flow OTP auth connected to NestJS `/api/v1/auth/*` + `/api/v1/users/me`
- **Routes:**
  - `app/(auth)/layout.tsx` — Dedicated auth layout wrapping all auth pages with `AuthShell`.
  - `/login` (`app/(auth)/login/page.tsx`) — Unified phone entry («ورود یا ثبت‌نام»).
  - `/register` (`app/(auth)/register/page.tsx`) — Redirects automatically to `/login` so all auth flows start from one unified screen.
  - `/verify-otp` (`app/(auth)/verify-otp/page.tsx` wrapped in `<Suspense>`) — Verifies 6-digit OTP via `POST /auth/otp/verify` (auto-registers new users on backend and sets HttpOnly cookies); if the user already has a `fullName`, signs in immediately; if it's a brand-new user without `fullName`, shows an inline one-field name completion step (`PATCH /users/me`) before redirecting home.
- **Feature Directory:** `features/auth/`
  - `schemas/auth.schemas.ts` — Zod v4 schemas (`iranPhoneSchema`, `loginSchema`, `verifyOtpSchema`, `completeProfileSchema`) with Persian/Arabic digit normalization (`normalizeDigits`).
  - `types/auth.types.ts` — Form input/output types + backend OTP response DTOs (`OtpRequestData`, `OtpVerifyData`, `LogoutData`, `PendingOtpMeta`).
  - `services/auth.service.ts` — Real API calls via `apiClient` (`POST /auth/otp/request`, `POST /auth/otp/verify`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `PATCH /users/me`).
  - `context/AuthContext.tsx` — `AuthProvider` (mounted in `app/layout.tsx`) & `useAuth()` hook syncing session state via `GET /auth/me` with silent refresh fallback and clean logout.
  - `components/LoginForm.tsx`, `components/VerifyOtpForm.tsx` — Unified login/auto-register + OTP + inline new-user profile completion flow (including dev-only one-click `devOtp` helper in `SMS_MODE=test`), plus `components/shared/HeaderAuthActions.tsx`.
  - `index.ts` — Public barrel exporting `AuthShell`, `LoginForm`, `VerifyOtpForm`, `AuthProvider`, `useAuth`.
- **Backend Endpoints Consumed (from `agent/backend/backend.md`):**
  - `POST /api/v1/auth/otp/request`, `POST /api/v1/auth/otp/verify`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, `PATCH /api/v1/users/me`.

### Feature: `consultations` (Consultation Booking & Tracking)
- **Date / Status:** 2026-12-04 — Implemented & connected to real NestJS `/api/v1/consultations/*` endpoints
- **Routes:** `/consultation` (`app/(public)/consultation/page.tsx` inside `(public)` layout)
- **Feature Directory:** `features/consultations/`
  - `schemas/consultation.schemas.ts` — Zod v4 validation for `consultationFormSchema` (matching backend `fullName`, Iranian `phone`, `age` 14–90, `city`, `type`, `noseType`, `hasPreviousSurgery`, `hasBreathingIssue`, `patientNote`) and `trackConsultationSchema`.
  - `types/consultation.types.ts` — Strongly typed consultation payloads and `ConsultationRecord`.
  - `services/consultation.service.ts` — Real API calls (`POST /consultations`, `GET /consultations/track/:trackingCode`, `GET /consultations/my`).
  - `components/ConsultationForm.tsx` — `"use client"` React Hook Form + Zod booking form; auto-fills signed-in user info from `useAuth()` and displays copyable `trackingCode` on success.
  - `components/ConsultationTracker.tsx` — `"use client"` tracking code lookup showing live Persian status badge (`PENDING` / `CONFIRMED` / `COMPLETED` / `CANCELLED`).
  - `components/ConsultationPage.tsx` + `index.ts` — Public page composition and barrel export.
- **Backend Endpoints Consumed (from `agent/backend/backend.md`):**
  - `POST /api/v1/consultations`, `GET /api/v1/consultations/track/:trackingCode`, `GET /api/v1/consultations/my`.

### Feature: `dashboard` & `panel` (3-Role RBAC in Dedicated `app/(panel)/` Route Group)
- **Date / Status:** 2026-12-05 — Isolated in `app/(panel)/` with dedicated `PanelShell` & `robots: { index: false, follow: false }`
- **Route Group:** `app/(panel)/layout.tsx` wraps all authenticated panels with `PanelShell` (role-aware sidebar, mobile drawer, panel topbar with `ThemeToggle`, no marketing footer or Speed Dial) and sets `noindex, nofollow` metadata for all panel pages.
- **Routes:**
  - `/dashboard` (`app/(panel)/dashboard/page.tsx`) — **Patient (`USER`) only**; wrapped in `<RoleGuard allowedRoles={["USER"]} redirectWrongRole>` so `SECRETARY` and `SUPER_ADMIN` are automatically redirected to `/secretary` or `/admin`.
  - `/secretary` (`app/(panel)/secretary/page.tsx`) — **Secretary (`SECRETARY` & `SUPER_ADMIN`) panel**; `USER` sees a `403` Forbidden view. Manages consultations (`GET /consultations`, `PATCH /consultations/:id`) and views users (`GET /users`) without role-edit or delete powers.
  - `/admin` (`app/(panel)/admin/page.tsx`) — **Super Admin (`SUPER_ADMIN`) only**; `USER` and `SECRETARY` see a `403` Forbidden view. Full consultation management (`GET`/`PATCH`/`DELETE /consultations`) + user & role management (`GET`/`PATCH`/`DELETE /users`).
- **Role-Aware UX Enforcement:**
  - `features/auth/utils/role.utils.ts` + `features/auth/components/RoleGuard.tsx` — Centralized `ROLE_LABELS`, `isStaffRole`, `getPanelRouteForRole`, `getPanelLabelForRole`, and reusable `RoleGuard`.
  - `HeaderAuthActions.tsx`, `MobileMenu.tsx`, `VerifyOtpForm.tsx`, and `ConsultationForm.tsx` — Staff (`SUPER_ADMIN` / `SECRETARY`) are redirected straight to their panel on login, see their panel button instead of patient "رزرو مشاوره", and cannot accidentally submit patient consultation bookings on `/consultation`.
- **Backend Endpoints Consumed (from `agent/backend/backend.md`):**
  - `GET /consultations/my` (`USER`), `GET/PATCH /consultations` (`SECRETARY`/`SUPER_ADMIN`), `DELETE /consultations/:id` (`SUPER_ADMIN`), `GET /users` (`SECRETARY`/`SUPER_ADMIN`), `PATCH/DELETE /users/:id` (`SUPER_ADMIN`).

### Feature: `gallery` (Before/After Rhinoplasty Results Gallery)
- **Date / Status:** 2026-12-03 — Implemented with real clinic photos (`public/gallery/*.jpeg`)
- **Routes:** `/gallery` (`app/(public)/gallery/page.tsx` — thin Server Component with SEO metadata inside the `(public)` route group so it shares `SiteHeader`, `SiteFooter`, and `FloatingContactDial`)
- **Feature Directory:** `features/gallery/`
  - `types/gallery.types.ts` — `GalleryCategory`, `GalleryCategoryOption`, `GalleryCaseItem` (supporting paired `beforeImage`/`afterImage`, custom `beforeLabel`/`afterLabel`, or single `combinedImage`).
  - `data/gallery-content.ts` — 5 filter categories (`all`, `natural`, `semi-fantasy`, `revision`, `septorhinoplasty`) and 6 real patient cases wired to all 11 photos in `public/gallery/` (`3+4`, `5+6`, `8+7`, `10+9`, `12+11` recovery comparison, and `1` combined before/after).
  - `components/GalleryGrid.tsx` — `"use client"` interactive category filter tabs, before/after comparison cards (gracefully switching between `next/image` and a refined placeholder frame when image URLs are not yet set), and an accessible detail modal (`role="dialog"`, Escape/backdrop close).
  - `components/GalleryPage.tsx` — Server Component page layout with header, `<GalleryGrid />`, and privacy/consultation CTA banner.
  - `index.ts` — Public barrel exporting only `GalleryPage`.
- **Libraries & Patterns Used:**
  - Next.js App Router (`next/image`, `next/link`, Route `Metadata`), RSC page wrapper with a single `"use client"` leaf (`GalleryGrid`), `lucide-react` icons, and 100% shadcn CSS variable tokens.
- **Architecture Decisions & Problems Prevented:**
  - **Decision:** Placed `/gallery` under `app/(public)/` and designed `GalleryCaseItem` with optional `beforeImage` / `afterImage` fields plus graceful fallback frames.
  - **Problem Prevented:** Automatically shares the persistent header/footer/speed-dial without duplication, prevents broken image icons before real clinic photos are uploaded, and lets backend API integration drop in cleanly later.
- **Backend Endpoints Consumed (from `agent/backend/backend.md`):**
  - `GET /api/v1/gallery/categories` and `GET /api/v1/gallery` (via `features/gallery/services/gallery.service.ts`, with automatic fallback to local `public/gallery/` showcase when backend is offline or empty).

### Feature: `assistant` (Guided Smart Clinic Assistant)
- **Date / Status:** 2026-12-05 — Implemented & connected to NestJS `/api/v1/assistant/*` endpoints
- **Routes:** `/assistant` (`app/(public)/assistant/page.tsx`, launched from persistent `FloatingAssistantButton` on all public pages)
- **Feature Directory:** `features/assistant/`
  - `types/assistant.types.ts` — `AssistantTopic`, `AssistantAnswer`, `ChatMessage`.
  - `services/assistant.service.ts` — Real API calls (`GET /assistant/topics`, `POST /assistant/ask`).
  - `components/AssistantChat.tsx` — `"use client"` guided chat UI: loads DB topics with dynamic category filter pills; clicking a topic animates it character-by-character into the read-only prompt bar; Send button transitions from `pointer-events-none opacity-35` (disabled) to active `bg-brand` once typed; clicking Send calls `POST /assistant/ask` and displays the doctor-approved answer + optional CTA link (`ctaLabel` / `ctaUrl`).
  - `components/AssistantPage.tsx` + `index.ts` — Page wrapper and public barrel.
- **Backend Endpoints Consumed (from `agent/backend/backend.md` Section 4.9):**
  - `GET /api/v1/assistant/topics`, `POST /api/v1/assistant/ask`.

### Feature: `support` (Persistent Threaded Support & Consultation Tickets — `/tickets`)
- **Date / Status:** 2026-12-05 — Fully connected to NestJS `/api/v1/tickets/*` endpoints (Section 4.10)
- **Routes:** `/support` (`app/(public)/support/page.tsx`, linked from both `/assistant` and `/consultation`)
- **Feature Directory:** `features/support/`
  - `schemas/support.schemas.ts`, `types/support.types.ts` — Zod v4 validation (`createTicketSchema`, `ticketMessageSchema`), `TicketStatus` (`OPEN` / `ANSWERED` / `CLOSED`), semantic `TICKET_STATUS_STYLES`, `SupportTicketItem`, `TicketMessageItem`.
  - `services/support.service.ts` — Real API calls for all 8 endpoints: `POST /tickets`, `GET /tickets/my`, `GET /tickets/my/:id`, `POST /tickets/my/:id/messages`, `GET /tickets`, `GET /tickets/:id`, `POST /tickets/:id/messages`, `PATCH /tickets/:id/status`.
  - `components/SupportQuestionForm.tsx` — Auth-gated ticket creation form returning copyable `ticketCode` (`TK-...`).
  - `components/SupportPage.tsx` + `index.ts` — Displays all 3 clickable clinic/secretary phone numbers alongside the ticket form.
- **Dashboard & Panel Integration:**
  - Patient `/dashboard` (`DashboardPage.tsx`) lists all user tickets (`GET /tickets/my`), expands full chronological threads (`GET /tickets/my/:id`), and lets patients send follow-up replies (`POST /tickets/my/:id/messages`).
  - Staff `/admin` & `/secretary` (`StaffPanelWorkspace.tsx`) includes «تیکت‌های مراجعین» tab with open-ticket counter, `CustomSelect` status updates (`PATCH /tickets/:id/status`), full thread viewer (`GET /tickets/:id`), and staff reply composer (`POST /tickets/:id/messages`).
- **Backend Endpoints Consumed (from `agent/backend/backend.md` Section 4.10):**
  - `POST /api/v1/tickets`, `GET /api/v1/tickets/my`, `GET /api/v1/tickets/my/:id`, `POST /api/v1/tickets/my/:id/messages`, `GET /api/v1/tickets`, `GET /api/v1/tickets/:id`, `POST /api/v1/tickets/:id/messages`, `PATCH /api/v1/tickets/:id/status`.

---

## 4. Entry Template (For Each New Feature / Major Change)

```markdown
### Feature: `<feature-name>`
- **Date / Status:** YYYY-MM-DD — Implemented / In Progress
- **Routes:** e.g. `/login`, `/register` (`app/(auth)/...`)
- **Feature Directory:** `features/<feature-name>/`
  - `components/` — ...
  - `hooks/` — ...
  - `services/` — ...
  - `schemas/` — ...
  - `types/` — ...
  - `index.ts` — Public exports
- **Libraries & Patterns Used:**
  - e.g. `react-hook-form` + `zod` (`zodResolver`)
- **Architecture Decisions & Problems Prevented:**
  - **Decision:** ...
  - **Problem Prevented:** e.g. Prevents unnecessary full-form re-renders, eliminates duplicated validation, avoids hydration mismatches, prevents token leaks, etc.
- **Backend Endpoints Consumed (from `agent/documentation.md`):**
  - `POST /api/...`
- **Notes / Follow-ups:**
  - ...
```
