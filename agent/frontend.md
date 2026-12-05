
### Update: Multi-Page Staff Panel with Notification Shortcuts (`2026-12-05`)
- **Routes Added:** `/admin/tickets`, `/admin/consultations`, `/admin/users` (under `app/(panel)/admin/`).
- **Overview (`StaffOverview.tsx`):** Replaced monolithic tabbed admin page on `/admin` & `/secretary` with live actionable notification/shortcut cards («شما X تیکت در انتظار پاسخ دارید» → `/admin/tickets`, «X نوبت مشاوره منتظر تایید است» → `/admin/consultations`, «کاربران و نقش‌ها» → `/admin/users`) plus urgent previews.
- **Categorized Tickets (`StaffTicketsView.tsx`):** Dedicated ticket page with 4 live-counted category tabs (**پاسخ داده نشده `OPEN`**, **پاسخ داده شده `ANSWERED`**, **بسته شده `CLOSED`**, **همه تیکت‌ها**), threaded chat replies, and `CustomSelect` status control.
- **Floating Modern Shell (`PanelShell.tsx`):** Non-fixed floating `rounded-3xl` sidebar + floating `rounded-2xl` header bar with dedicated role-aware links.
