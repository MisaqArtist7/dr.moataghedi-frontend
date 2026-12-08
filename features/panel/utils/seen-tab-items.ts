import { useCallback, useEffect, useState } from "react";

function readSeenMap(storageKey: string): Record<string, string[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, string[]>)
      : {};
  } catch {
    return {};
  }
}

function writeSeenMap(storageKey: string, map: Record<string, string[]>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

/**
 * Tracks seen item IDs per status tab in localStorage so any status tab that
 * receives a new unseen item floats (`animate-ticket-alert`) until clicked/viewed.
 */
export function useUnseenTabAlerts(
  storageKey: string,
  itemsByTab: Record<string, string[]>,
  activeTab: string,
  ready = true
) {
  const [seenMap, setSeenMap] = useState<Record<string, string[]>>(() =>
    readSeenMap(storageKey)
  );

  const markTabSeen = useCallback(
    (tabId: string, ids?: string[]) => {
      if (!tabId || tabId === "ALL") return;
      const targetIds = ids ?? itemsByTab[tabId] ?? [];
      if (targetIds.length === 0) return;

      setSeenMap((prev) => {
        const existing = new Set(prev[tabId] ?? []);
        let changed = false;
        for (const id of targetIds) {
          if (!existing.has(id)) {
            existing.add(id);
            changed = true;
          }
        }
        if (!changed) return prev;
        const next = { ...prev, [tabId]: Array.from(existing) };
        writeSeenMap(storageKey, next);
        return next;
      });
    },
    [itemsByTab, storageKey]
  );

  // Automatically mark the currently active tab's items as seen
  useEffect(() => {
    if (!ready) return;
    if (activeTab && activeTab !== "ALL") {
      markTabSeen(activeTab);
    }
  }, [activeTab, ready, markTabSeen]);

  const hasUnseen = useCallback(
    (tabId: string): boolean => {
      if (!ready || !tabId || tabId === "ALL" || tabId === activeTab) {
        return false;
      }
      const currentIds = itemsByTab[tabId] ?? [];
      if (currentIds.length === 0) return false;
      const seen = new Set(seenMap[tabId] ?? []);
      return currentIds.some((id) => !seen.has(id));
    },
    [activeTab, itemsByTab, ready, seenMap]
  );

  return { hasUnseen, markTabSeen };
}
