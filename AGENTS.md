<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project Architecture & Agent Workflow

This project uses a **Feature-Based Architecture** and maintains a dedicated `agent/` folder:

1. **Before designing or writing code**, always read:
   - `agent/backend/backend.md` & `agent/backend/docs.md` — Backend API contract, data models, HttpOnly cookie auth flow, and business rules to keep frontend and backend fully aligned.
   - `agent/frontend/frontend.md` — Frontend Feature-Based Architecture rules, tech stack, and the living implementation log of all built features, libraries used, and problems prevented.
2. **During implementation**, strictly follow the Feature-Based Architecture defined in `agent/frontend/frontend.md` (keep `app/` thin, encapsulate domain logic under `features/<feature-name>/`, and import features only through their `index.ts` barrel).
3. **After implementing or modifying any feature, page, or architectural decision**, update `agent/frontend/frontend.md` using its entry template so it accurately reflects:
   - Exact routes, feature files, and architecture used
   - Libraries and patterns chosen
   - Why each choice was made and what specific problems it prevents
   - Backend endpoints consumed from `agent/backend/backend.md`

