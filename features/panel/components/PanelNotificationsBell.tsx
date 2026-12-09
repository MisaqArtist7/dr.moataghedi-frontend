"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  BellRing,
  CalendarClock,
  CheckCircle2,
  MessageSquareHeart,
  Ticket,
  Volume2,
  VolumeX,
} from "lucide-react";
import { isStaffRole, useAuth } from "@/features/auth";
import { fetchAdminReviews } from "@/features/reviews";
import { fetchAllTickets, fetchMyTickets } from "@/features/support";
import { cn } from "@/lib/utils";
import {
  fetchAllConsultations,
  fetchMyNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../services/panel.service";
import {
  isNotificationSoundMuted,
  playNotificationSound,
  setNotificationSoundMuted,
  unlockNotificationAudio,
} from "../utils/notification-sound";
import {
  emitNotificationsChanged,
  emitPanelLiveUpdate,
  useNotificationsChanged,
} from "../utils/live-sync";
import {
  isTicketReplyUnseen,
  markTicketReplySeen,
} from "../utils/seen-tickets";

const DISMISSED_STAFF_BELL_KEY = "dr_moataghedi_dismissed_staff_bell";

function readDismissedBellMap(): Record<string, string[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(DISMISSED_STAFF_BELL_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, string[]>)
      : {};
  } catch {
    return {};
  }
}

function dismissBellGroup(groupId: string, itemIds: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const map = readDismissedBellMap();
    map[groupId] = Array.from(new Set([...(map[groupId] ?? []), ...itemIds]));
    window.localStorage.setItem(DISMISSED_STAFF_BELL_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

function getUndismissedIds(groupId: string, currentIds: string[]): string[] {
  const dismissed = new Set(readDismissedBellMap()[groupId] ?? []);
  return currentIds.filter((id) => !dismissed.has(id));
}

interface PanelNotificationItem {
  id: string;
  kind: "ticket" | "consultation" | "review";
  title: string;
  subtitle: string;
  count?: number;
  href: string;
  notificationId?: string;
  dismissGroupIds?: string[];
  ticketMeta?: {
    id: string;
    status: string;
    lastMessageAt?: string | null;
    updatedAt?: string | null;
  };
}

export function PanelNotificationsBell() {
  const router = useRouter();
  const { user } = useAuth();
  const [items, setItems] = useState<PanelNotificationItem[]>([]);
  const [totalBadgeCount, setTotalBadgeCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);

  const initializedRef = useRef(false);
  const prevBadgeCountRef = useRef(0);
  const prevItemIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setSoundMuted(isNotificationSoundMuted());
    const handleUnlock = () => unlockNotificationAudio();
    window.addEventListener("pointerdown", handleUnlock, { passive: true });
    window.addEventListener("keydown", handleUnlock, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", handleUnlock);
      window.removeEventListener("keydown", handleUnlock);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function loadNotifications() {
      if (!user) return;
      const nextItems: PanelNotificationItem[] = [];
      let badgeCount = 0;

      if (isStaffRole(user.role)) {
        const [ticketsRes, consultRes, reviewsRes, staffNotifsRes] =
          await Promise.all([
            fetchAllTickets({ limit: 100, status: "OPEN" }).catch(() => ({
              data: [],
              meta: undefined,
            })),
            fetchAllConsultations({ limit: 100, status: "PENDING" }).catch(
              () => ({
                data: [],
                meta: undefined,
              })
            ),
            fetchAdminReviews({ page: 1, limit: 50, status: "PENDING" }).catch(
              () => ({
                data: { items: [] },
              })
            ),
            fetchMyNotifications({ limit: 20, unreadOnly: true }).catch(() => ({
              data: [],
              meta: undefined,
            })),
          ]);

        const openTicketIds = ticketsRes.data.map((t) => t.id);
        const unseenOpenTicketIds = getUndismissedIds(
          "staff-open-tickets",
          openTicketIds
        );
        const pendingConsultIds = consultRes.data.map((c) => c.id);
        const unseenPendingConsultIds = getUndismissedIds(
          "staff-pending-consults",
          pendingConsultIds
        );
        const pendingReviewIds = reviewsRes.data.items.map((r) => r.id);
        const unseenPendingReviewIds = getUndismissedIds(
          "staff-pending-reviews",
          pendingReviewIds
        );

        if (unseenOpenTicketIds.length > 0) {
          nextItems.push({
            id: "staff-open-tickets",
            kind: "ticket",
            title: "تیکت‌های بی‌پاسخ مراجعین",
            subtitle: `شما ${unseenOpenTicketIds.length.toLocaleString("fa-IR")} تیکت جدید در انتظار پاسخ دارید`,
            count: unseenOpenTicketIds.length,
            href: "/admin/tickets",
            dismissGroupIds: unseenOpenTicketIds,
          });
          badgeCount += unseenOpenTicketIds.length;
        }

        if (unseenPendingConsultIds.length > 0) {
          nextItems.push({
            id: "staff-pending-consults",
            kind: "consultation",
            title: "نوبت‌های مشاوره در انتظار تایید",
            subtitle: `${unseenPendingConsultIds.length.toLocaleString("fa-IR")} درخواست جدید منتظر بررسی است`,
            count: unseenPendingConsultIds.length,
            href: "/admin/consultations",
            dismissGroupIds: unseenPendingConsultIds,
          });
          badgeCount += unseenPendingConsultIds.length;
        }

        if (unseenPendingReviewIds.length > 0) {
          nextItems.push({
            id: "staff-pending-reviews",
            kind: "review",
            title: "نظرات جدید در انتظار تایید",
            subtitle: `${unseenPendingReviewIds.length.toLocaleString("fa-IR")} نظر جدید منتظر بررسی است`,
            count: unseenPendingReviewIds.length,
            href: "/admin/reviews",
            dismissGroupIds: unseenPendingReviewIds,
          });
          badgeCount += unseenPendingReviewIds.length;
        }

        for (const n of staffNotifsRes.data.slice(0, 5)) {
          nextItems.push({
            id: `notif-${n.id}`,
            notificationId: n.id,
            kind: "ticket",
            title: n.title,
            subtitle: n.body,
            href: "/admin/tickets",
          });
        }
        badgeCount +=
          staffNotifsRes.meta?.unreadCount ?? staffNotifsRes.data.length;
      } else {
        const [ticketsRes, myNotifsRes] = await Promise.all([
          fetchMyTickets({ limit: 30 }).catch(() => ({ data: [] })),
          fetchMyNotifications({ limit: 20, unreadOnly: true }).catch(() => ({
            data: [],
            meta: undefined,
          })),
        ]);

        const unreadNotifs = myNotifsRes.data;
        for (const n of unreadNotifs.slice(0, 5)) {
          const isTicketNotif =
            !n.consultationId && n.title.includes("تیکت");
          nextItems.push({
            id: `notif-${n.id}`,
            notificationId: n.id,
            kind: isTicketNotif ? "ticket" : "consultation",
            title: n.title,
            subtitle: n.body,
            href: isTicketNotif
              ? "/dashboard/tickets"
              : "/dashboard/consultations",
          });
        }
        badgeCount += myNotifsRes.meta?.unreadCount ?? unreadNotifs.length;

        const answeredTickets = ticketsRes.data.filter((t) =>
          isTicketReplyUnseen(t)
        );
        for (const t of answeredTickets.slice(0, 3)) {
          nextItems.push({
            id: `tk-${t.id}`,
            kind: "ticket",
            title: `پاسخ جدید: ${t.subject}`,
            subtitle: `کد ${t.ticketCode} • پاسخ کلینیک ثبت شد`,
            href: "/dashboard/tickets",
            ticketMeta: {
              id: t.id,
              status: t.status,
              lastMessageAt: t.lastMessageAt,
            },
          });
        }
        badgeCount += answeredTickets.length;
      }

      if (!cancelled) {
        const nextIds = new Set(nextItems.map((i) => i.id));
        const hasNewItem = nextItems.some(
          (i) => !prevItemIdsRef.current.has(i.id)
        );
        const countChanged = badgeCount !== prevBadgeCountRef.current;

        if (
          initializedRef.current &&
          (badgeCount > prevBadgeCountRef.current || hasNewItem)
        ) {
          playNotificationSound();
        }

        if (initializedRef.current && (countChanged || hasNewItem)) {
          emitPanelLiveUpdate();
        }

        initializedRef.current = true;
        prevBadgeCountRef.current = badgeCount;
        prevItemIdsRef.current = nextIds;

        setItems(nextItems);
        setTotalBadgeCount(badgeCount);
      }
    }

    void loadNotifications();

    const POLL_INTERVAL_MS = 10_000;
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadNotifications();
      }
    }, POLL_INTERVAL_MS);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void loadNotifications();
      }
    };
    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    const handleNotifSync = () => {
      void loadNotifications();
    };
    window.addEventListener(
      "dr-moataghedi:notifications-changed",
      handleNotifSync
    );

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener(
        "dr-moataghedi:notifications-changed",
        handleNotifSync
      );
    };
  }, [user]);

  useNotificationsChanged(() => undefined);

  useEffect(() => {
    if (!open) return;
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open]);

  const hasNotifications = totalBadgeCount > 0;
  const hasUnreadServerNotifs = items.some((i) => Boolean(i.notificationId));

  async function handleItemClick(item: PanelNotificationItem) {
    setOpen(false);
    const targetHref = item.href;

    if (item.dismissGroupIds && item.dismissGroupIds.length > 0) {
      dismissBellGroup(item.id, item.dismissGroupIds);
      const decrement = item.count ?? item.dismissGroupIds.length;
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setTotalBadgeCount((prev) => Math.max(0, prev - decrement));
      emitNotificationsChanged();
      router.push(targetHref);
      return;
    }
    if (item.ticketMeta) {
      markTicketReplySeen(item.ticketMeta);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setTotalBadgeCount((prev) => Math.max(0, prev - 1));
      emitNotificationsChanged();
      router.push(targetHref);
      return;
    }
    if (item.notificationId) {
      try {
        await markNotificationAsRead(item.notificationId);
        setItems((prev) => prev.filter((i) => i.id !== item.id));
        setTotalBadgeCount((prev) => Math.max(0, prev - 1));
        emitNotificationsChanged();
      } catch {
        // ignore
      }
    }
    router.push(targetHref);
  }

  async function handleMarkAllRead() {
    for (const item of items) {
      if (item.dismissGroupIds && item.dismissGroupIds.length > 0) {
        dismissBellGroup(item.id, item.dismissGroupIds);
      }
      if (item.ticketMeta) {
        markTicketReplySeen(item.ticketMeta);
      }
    }
    try {
      if (hasUnreadServerNotifs) {
        await markAllNotificationsAsRead();
      }
    } catch {
      // ignore
    }
    setItems([]);
    setTotalBadgeCount(0);
    emitNotificationsChanged();
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {/* Bell Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={
          hasNotifications
            ? `${totalBadgeCount.toLocaleString("fa-IR")} اعلان جدید`
            : "اعلان‌ها"
        }
        className={cn(
          "relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border shadow-xs transition-colors",
          hasNotifications
            ? "border-status-ticket bg-status-ticket text-brand-foreground hover:opacity-90"
            : "border-border bg-card text-muted-foreground hover:border-brand/50 hover:text-brand"
        )}
      >
        {/* Expanding Sound-Wave Halo when notifications exist */}
        {hasNotifications ? (
          <span
            aria-hidden="true"
            className="animate-bell-halo pointer-events-none absolute inset-0 rounded-xl border-2 border-status-ticket/60"
          />
        ) : null}

        {hasNotifications ? (
          <BellRing className="animate-bell-ring size-4.5" />
        ) : (
          <Bell className="size-4.5" />
        )}

        {hasNotifications ? (
          <span className="absolute -left-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full border border-status-ticket/45 bg-card px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-status-ticket shadow-sm">
            {totalBadgeCount.toLocaleString("fa-IR")}
          </span>
        ) : null}
      </button>

      {/* Hover / Click Popover (pt-2 keeps hover bridge unbroken) */}
      {open ? (
        <div
          role="menu"
          aria-label="لیست اعلان‌ها"
          className="absolute left-0 top-full z-50 w-80 pt-2 sm:w-92"
        >
          <div className="overflow-hidden rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-2xl shadow-primary/15">
            <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-foreground">
                  اعلان‌های سیستم
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const nextMuted = !soundMuted;
                    setSoundMuted(nextMuted);
                    setNotificationSoundMuted(nextMuted);
                    if (!nextMuted) {
                      playNotificationSound(true);
                    }
                  }}
                  title={
                    soundMuted
                      ? "فعال کردن صدای اعلان"
                      : "بی‌صدا کردن اعلان‌ها"
                  }
                  aria-label={
                    soundMuted
                      ? "فعال کردن صدای اعلان"
                      : "بی‌صدا کردن اعلان‌ها"
                  }
                  className={cn(
                    "inline-flex size-6 cursor-pointer items-center justify-center rounded-lg border transition-colors",
                    soundMuted
                      ? "border-border bg-background text-muted-foreground hover:text-foreground"
                      : "border-brand/30 bg-brand/10 text-brand hover:bg-brand/20"
                  )}
                >
                  {soundMuted ? (
                    <VolumeX className="size-3.5" />
                  ) : (
                    <Volume2 className="size-3.5" />
                  )}
                </button>
              </div>
              <div className="flex items-center gap-2">
                {hasNotifications ? (
                  <button
                    type="button"
                    onClick={() => void handleMarkAllRead()}
                    className="cursor-pointer text-[10px] font-bold text-brand hover:underline"
                  >
                    همه را خواندم
                  </button>
                ) : null}
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                    hasNotifications
                      ? "bg-status-ticket-soft text-status-ticket"
                      : "bg-secondary text-muted-foreground"
                  )}
                >
                  {hasNotifications
                    ? `${totalBadgeCount.toLocaleString("fa-IR")} مورد جدید`
                    : "بدون اعلان"}
                </span>
              </div>
            </div>

            {!hasNotifications ? (
              <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                <CheckCircle2 className="size-6 text-status-completed" />
                <p className="text-xs font-semibold text-muted-foreground">
                  در حال حاضر اعلان جدیدی وجود ندارد.
                </p>
              </div>
            ) : (
              <ul className="mt-1.5 max-h-72 space-y-1 overflow-y-auto">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => void handleItemClick(item)}
                      role="menuitem"
                      className="group flex w-full cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 text-right transition-colors hover:bg-muted"
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl",
                          item.kind === "ticket"
                            ? "bg-status-ticket-soft text-status-ticket"
                            : item.kind === "review"
                              ? "bg-rose-100 text-rose-600"
                              : "bg-brand-soft text-brand"
                        )}
                      >
                        {item.kind === "ticket" ? (
                          <Ticket className="size-4" />
                        ) : item.kind === "review" ? (
                          <MessageSquareHeart className="size-4" />
                        ) : (
                          <CalendarClock className="size-4" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-bold text-foreground group-hover:text-brand">
                            {item.title}
                          </p>
                          {item.count !== undefined ? (
                            <span
                              className={cn(
                                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                                item.kind === "ticket"
                                  ? "bg-status-ticket-soft text-status-ticket"
                                  : item.kind === "review"
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-brand-soft text-primary"
                              )}
                            >
                              {item.count.toLocaleString("fa-IR")} عدد
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {item.subtitle}
                        </p>
                      </div>
                      <ArrowLeft className="mt-1 size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-brand" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
