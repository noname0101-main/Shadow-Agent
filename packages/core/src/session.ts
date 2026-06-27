import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { ChatMessage, Session } from "./types.js";

export class SessionStore {
  private readonly sessionsDir: string;

  constructor(sessionsDir: string) {
    this.sessionsDir = sessionsDir;
  }

  private sessionPath(id: string): string {
    return path.join(this.sessionsDir, `${id}.json`);
  }

  async ensureDir(): Promise<void> {
    await fs.mkdir(this.sessionsDir, { recursive: true });
  }

  async create(): Promise<Session> {
    await this.ensureDir();
    const now = new Date().toISOString();
    const session: Session = {
      id: randomUUID(),
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    await this.save(session);
    return session;
  }

  async get(id: string): Promise<Session | null> {
    try {
      const raw = await fs.readFile(this.sessionPath(id), "utf-8");
      return JSON.parse(raw) as Session;
    } catch {
      return null;
    }
  }

  async getOrCreate(id?: string): Promise<Session> {
    if (id) {
      const existing = await this.get(id);
      if (existing) {
        return existing;
      }
    }
    return this.create();
  }

  async save(session: Session): Promise<void> {
    await this.ensureDir();
    session.updatedAt = new Date().toISOString();
    await fs.writeFile(
      this.sessionPath(session.id),
      JSON.stringify(session, null, 2),
      "utf-8",
    );
  }

  async addMessage(
    sessionId: string,
    message: Omit<ChatMessage, "timestamp">,
  ): Promise<Session> {
    const session = (await this.get(sessionId)) ?? (await this.create());
    session.messages.push({
      ...message,
      timestamp: new Date().toISOString(),
    });
    await this.save(session);
    return session;
  }

  toOpenRouterMessages(
    session: Session,
  ): Array<{ role: "user" | "assistant"; content: string }> {
    return session.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
  }

  /** Derive a display title from the first user message. */
  static sessionTitle(session: Session): string {
    const first = session.messages.find((m) => m.role === "user");
    if (!first?.content.trim()) return "New chat";
    const text = first.content.trim();
    return text.length > 48 ? `${text.slice(0, 48)}…` : text;
  }

  /** List recent sessions sorted by last update. */
  async list(limit = 40): Promise<
    Array<{
      id: string;
      title: string;
      updatedAt: string;
      createdAt: string;
      messageCount: number;
    }>
  > {
    await this.ensureDir();
    let files: string[];
    try {
      files = await fs.readdir(this.sessionsDir);
    } catch {
      return [];
    }

    const summaries: Array<{
      id: string;
      title: string;
      updatedAt: string;
      createdAt: string;
      messageCount: number;
    }> = [];

    for (const file of files) {
      if (!file.endsWith(".json")) continue;
      try {
        const raw = await fs.readFile(
          path.join(this.sessionsDir, file),
          "utf-8",
        );
        const session = JSON.parse(raw) as Session;
        if (session.messages.length === 0) continue;
        summaries.push({
          id: session.id,
          title: SessionStore.sessionTitle(session),
          updatedAt: session.updatedAt,
          createdAt: session.createdAt,
          messageCount: session.messages.length,
        });
      } catch {
        // skip corrupt session files
      }
    }

    return summaries
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, limit);
  }
}
