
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
