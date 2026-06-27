export interface SessionSummary {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
  messageCount: number;
}

export interface StoredSession {
  id: string;
  messages: Array<{ role: "user" | "assistant"; content: string; timestamp: string }>;
  createdAt: string;
  updatedAt: string;
}

export async function fetchSessionList(): Promise<SessionSummary[]> {
  const res = await fetch("/api/sessions");
  if (!res.ok) return [];
  const data = (await res.json()) as { sessions?: SessionSummary[] };
  return data.sessions ?? [];
}

export async function fetchSession(id: string): Promise<StoredSession | null> {
  const res = await fetch(`/api/sessions?id=${encodeURIComponent(id)}`);
  if (!res.ok) return null;
  const data = (await res.json()) as { session?: StoredSession };
  return data.session ?? null;
}

const USER_NAME_KEY = "shadow-agent-user-name";
const USER_EMAIL_KEY = "shadow-agent-user-email";

export function getUserProfile(): { name: string; email: string } {
  if (typeof window === "undefined") {
    return { name: "You", email: "shadowagent.dev" };
  }
  return {
    name: localStorage.getItem(USER_NAME_KEY) ?? "You",
    email: localStorage.getItem(USER_EMAIL_KEY) ?? "shadowagent.dev",
  };
}

export function setUserProfile(name: string, email: string): void {
  localStorage.setItem(USER_NAME_KEY, name);
  localStorage.setItem(USER_EMAIL_KEY, email);
}

export function userInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "SA";
}
