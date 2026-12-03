# Frontend Architecture & Implementation Log — Dr. Moataghedi

> **Purpose:** This file is the **frontend living document** maintained by the frontend agent.
> It defines the frontend's **Feature-Based Architecture** and tracks every implemented feature/page in detail:
> - Exact routes, files, and folder structure
> - Libraries & architectural patterns used
> - **Why** each choice was made and **what specific problems it prevents**
> - Alignment with the backend specification in `agent/documentation.md`

---

## 1. Tech Stack & Current Baseline

- **Status:** Initial scaffold ready; awaiting backend/project specification in `agent/documentation.md` before building features.
- **Core Stack:**
  - **Next.js `16.5.0`** (App Router + Turbopack, `cacheComponents: true`, `partialPrefetching: true` in `next.config.ts`)
  - **React `19.3.1`** + **TypeScript `5`** (`strict: true`, path alias `@/*` → `./*`)
  - **Tailwind CSS `4.3.3`** (`@tailwindcss/turbopack`, `tw-animate-css`)
  - **shadcn (`base-nova`)** on `@base-ui/react` + `lucide-react` (`components.json`, `components/ui/button.tsx`)
  - **Forms & Validation:** `react-hook-form` + `zod` v4 + `@hookform/resolvers`
  - **Utilities:** `lib/utils.ts` (`cn` helper)
  - **Package Manager:** `pnpm`
- **Why this baseline:** Standardizing on `react-hook-form` + `zod` + `shadcn` (`@base-ui/react`) from the start ensures type-safe form validation and accessible, consistent UI primitives across all features, preventing fragmented form logic and styling drift.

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

*(Logged below as each feature is built.)*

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
