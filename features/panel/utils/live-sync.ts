import { useEffect, useRef } from "react";

const PANEL_LIVE_UPDATE_EVENT = "dr-moataghedi:panel-live-update";
const NOTIFICATIONS_CHANGED_EVENT = "dr-moataghedi:notifications-changed";

/**
 * Broadcasts a real-time sync signal to all mounted panel views (sidebar badges,
 * overview cards, consultations, tickets, reviews, users) so they silently refresh
 * their data without a full page reload.
 */
export function emitPanelLiveUpdate(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(PANEL_LIVE_UPDATE_EVENT));
}

/**
 * Broadcasts that notifications were read/cleared so the bell and sidebar badges
 * immediately sync without waiting for the next polling cycle.
 */
export function emitNotificationsChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(NOTIFICATIONS_CHANGED_EVENT));
}

export function useNotificationsChanged(onChanged: () => void): void {
  const callbackRef = useRef(onChanged);
  useEffect(() => {
    callbackRef.current = onChanged;
  }, [onChanged]);

  useEffect(() => {
    const handler = () => callbackRef.current();
    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, handler);
    return () => {
      window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, handler);
    };
  }, []);
}

/**
 * Subscribes a panel view to real-time updates triggered by PanelNotificationsBell
 * as well as a gentle background sync while the browser tab is visible.
 */
export function usePanelLiveSync(
  onSilentRefresh: () => void | Promise<void>,
  options?: { enabled?: boolean; intervalMs?: number }
): void {
  const enabled = options?.enabled ?? true;
  const intervalMs = options?.intervalMs ?? 12_000;
  const callbackRef = useRef(onSilentRefresh);

  useEffect(() => {
    callbackRef.current = onSilentRefresh;
  }, [onSilentRefresh]);

  useEffect(() => {
    if (!enabled) return;

    let inFlight = false;
    const runRefresh = () => {
      if (inFlight || document.visibilityState !== "visible") return;
      inFlight = true;
      Promise.resolve(callbackRef.current()).finally(() => {
        inFlight = false;
      });
    };

    window.addEventListener(PANEL_LIVE_UPDATE_EVENT, runRefresh);
    window.addEventListener("focus", runRefresh);
    document.addEventListener("visibilitychange", runRefresh);

    const intervalId = window.setInterval(runRefresh, intervalMs);

    return () => {
      window.removeEventListener(PANEL_LIVE_UPDATE_EVENT, runRefresh);
      window.removeEventListener("focus", runRefresh);
      document.removeEventListener("visibilitychange", runRefresh);
      window.clearInterval(intervalId);
    };
  }, [enabled, intervalMs]);
}
