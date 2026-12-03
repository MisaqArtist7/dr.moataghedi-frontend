# Project Documentation — Dr. Moataghedi (Frontend)

> **Purpose:** This file is the **single source of truth** for the project's architecture, folder structure, tech stack, and engineering rules.
> Every AI agent and developer MUST read this file (along with `agent/frontend.md`) **before** designing or implementing any feature, page, or refactor.

---

## 1. Project Overview

- **Repository:** `dr.moataghedi-frontend` (Standalone frontend repository)
- **Backend Relationship:** The backend lives in a separate root directory/repository (`dr.moataghedi-backend`). Frontend communicates with the backend exclusively via HTTP APIs (configured through environment variables).
- **Architecture Style:** **Feature-Based Architecture** on top of **Next.js App Router**.

---

## 2. Tech Stack

| Layer | Technology | Notes |
| --- | --- | --- |
| Framework | **Next.js 16.5** (App Router + Turbopack) | `cacheComponents: true`, `partialPrefetching: true` |
| UI Runtime | **React 19.3** + **TypeScript 5** (`strict: true`) | Path alias `@/*` maps to repo root (`./*`) |
| Styling | **Tailwind CSS v4** (`@tailwindcss/turbopack`, `tw-animate-css`) | Global styles in `app/globals.css` |
| UI Kit | **shadcn** (`base-nova` style) + **@base-ui/react** + **lucide-react** | Primitives live in `components/ui/` |
| Forms & Validation | **react-hook-form** + **zod v4** + **@hookform/resolvers** | Standard for all client-side & schema-driven forms |
| Package Manager | **pnpm** | Always use `pnpm` (never `npm` or `yarn`) |
| Linting | **ESLint 10** (`eslint-config-next`) | Run `pnpm lint` to verify |

---

## 3. Feature-Based Directory Structure

The project is organized by **business domain (features)** rather than technical file types.

```text
dr.moataghedi-frontend/
├── agent/                        # Agent knowledge base & living implementation docs
│   ├── documentation.md          # THIS FILE: Architecture, rules, conventions (Blueprint)
│   └── frontend.md               # Living record of what is implemented, how, and why
│
├── app/                          # Next.js App Router (THIN routing layer ONLY)
│   ├── (auth)/                   # Route group for auth pages (e.g. login, register)
│   ├── (public)/                 # Public-facing routes (landing, blog, about, etc.)
│   ├── (dashboard)/              # Authenticated/protected routes
│   ├── layout.tsx                # Root layout
│   ├── globals.css               # Tailwind v4 theme & global CSS
│   └── page.tsx                  # Entry route (delegates to features/)
│
├── features/                     # CORE: Self-contained business features
│   └── <feature-name>/           # e.g. auth, appointments, patients, profile
│       ├── components/           # Feature-specific UI components
│       ├── hooks/                # Feature-specific React hooks
│       ├── services/             # API calls & data-fetching logic for this feature
│       ├── schemas/              # Zod validation schemas
│       ├── types/                # TypeScript types & DTOs for this feature
│       ├── utils/                # Feature-specific pure helpers
│       └── index.ts              # Public API barrel file (ONLY entry point for outside imports)
│
├── components/                   # Shared, feature-agnostic UI
│   ├── ui/                       # shadcn / Base UI primitives (Button, Input, Dialog, ...)
│   └── shared/                   # Reusable cross-feature components (Navbar, Footer, EmptyState, ...)
│
├── lib/                          # Core app infrastructure & utilities
│   ├── utils.ts                  # `cn` and general helpers
│   ├── api-client.ts             # Shared HTTP client / fetch wrapper (when added)
│   └── constants.ts              # App-wide constants & env helpers (when added)
│
├── hooks/                        # Truly global, feature-agnostic hooks
├── types/                        # Truly global shared TypeScript types
├── public/                       # Static assets (images, fonts, icons)
└── AGENTS.md                     # Agent entry instructions
```

---

## 4. Architectural Rules & Boundaries

1. **Keep `app/` Thin:**
   - Files inside `app/` (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`) should only handle routing, metadata, layouts, route params, and composing top-level components imported from `features/<feature-name>`.
   - Do **not** place business logic, complex state, validation schemas, or API calls directly inside `app/`.

2. **Strict Feature Isolation (Public Barrel Rule):**
   - Each feature in `features/<feature-name>/` exposes its public interface through `features/<feature-name>/index.ts`.
   - Other features and `app/` routes must import **only** from `@/features/<feature-name>` — **never** deep-import internal files like `@/features/auth/components/LoginForm`.
   - Avoid circular dependencies between features. If logic or UI is shared by 2+ features, extract it into `components/shared/`, `lib/`, `hooks/`, or `types/`.

3. **Create Subfolders Only When Needed:**
   - Do not create empty boilerplate folders inside a feature. Add `components/`, `hooks/`, `services/`, `schemas/`, `types/`, or `utils/` only when that feature actually needs them.

4. **Server vs. Client Components (Next.js 16):**
   - Default to **React Server Components (RSC)**.
   - Add `"use client"` only at the lowest leaf component that needs browser APIs, event handlers, or React hooks.
   - Because `cacheComponents: true` is enabled in `next.config.ts`, always check Next.js 16 docs in `node_modules/next/dist/docs/` before using caching, dynamic data, or route segment configs.

5. **Forms & Validation:**
   - All forms must use `react-hook-form` with `@hookform/resolvers/zod` and schemas defined in `features/<feature-name>/schemas/`.
   - Never duplicate validation rules manually across UI components.

6. **Styling & UI Primitives:**
   - Prefer existing primitives in `components/ui/` (shadcn `base-nova` / `@base-ui/react`).
   - Use Tailwind utility classes and the `cn()` helper from `@/lib/utils`.

7. **Backend API Integration:**
   - All API base URLs come from environment variables (never hardcoded).
   - Keep request/response DTO types in `features/<feature-name>/types/` and document the expected backend contract in `agent/frontend.md` so the backend agent/developer stays in sync.

---

## 5. Agent Workflow (Mandatory)

Whenever an agent works on this repository:

1. **Before coding:** Read `agent/documentation.md` (this file) AND `agent/frontend.md` to understand both the architectural rules and what has already been built.
2. **Design & Implement:** Build the feature strictly following the feature-based structure and rules above.
3. **After coding:** Update `agent/frontend.md` with a clear, concrete record of:
   - What pages/features were added or modified.
   - Exact architecture, folder/file structure, and libraries used.
   - Technical decisions and **which problems they prevent** (e.g., race conditions, hydration issues, prop drilling, form re-renders, token leaks, etc.).
   - Backend API endpoints/contracts relied upon.
