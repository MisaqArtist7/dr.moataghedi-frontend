const SEEN_TICKETS_KEY = "dr_moataghedi_seen_ticket_replies";

interface TicketLike {
  id: string;
  status: string;
  lastMessageAt?: string | null;
  updatedAt?: string | null;
}

function getVersion(ticket: TicketLike): string {
  return ticket.lastMessageAt || ticket.updatedAt || "1";
}

function readMap(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SEEN_TICKETS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

function writeMap(map: Record<string, string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SEEN_TICKETS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function isTicketReplyUnseen(ticket: TicketLike): boolean {
  if (ticket.status !== "ANSWERED") return false;
  const map = readMap();
  return map[ticket.id] !== getVersion(ticket);
}

export function markTicketReplySeen(ticket: TicketLike): void {
  const map = readMap();
  map[ticket.id] = getVersion(ticket);
  writeMap(map);
}

export function markAllTicketRepliesSeen(tickets: TicketLike[]): void {
  const map = readMap();
  let changed = false;
  for (const t of tickets) {
    if (t.status === "ANSWERED") {
      const ver = getVersion(t);
      if (map[t.id] !== ver) {
        map[t.id] = ver;
        changed = true;
      }
    }
  }
  if (changed) writeMap(map);
}
