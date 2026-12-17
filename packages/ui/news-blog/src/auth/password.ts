import type { AuthAdapter, AuthSession } from "./types";

const SESSION_KEY = "news-blog:auth";

function resolvePassword(explicit?: string): string {
  if (explicit) return explicit;
  const nodeEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env;
  if (nodeEnv?.NEWS_BLOG_ADMIN_PASSWORD) {
    return nodeEnv.NEWS_BLOG_ADMIN_PASSWORD;
  }
  if (typeof import.meta !== "undefined") {
    const env = (import.meta as ImportMeta & { env?: Record<string, string> }).env;
    if (env?.VITE_NEWS_BLOG_ADMIN_PASSWORD) {
      return env.VITE_NEWS_BLOG_ADMIN_PASSWORD;
    }
  }
  return "admin";
}

/**
 * Simple password gate for demos. Default password is `admin`
 * (override with NEWS_BLOG_ADMIN_PASSWORD / VITE_NEWS_BLOG_ADMIN_PASSWORD).
 */
export class PasswordAuthAdapter implements AuthAdapter {
  private password: string;
  private storageKey: string;

  constructor(options?: { password?: string; storageKey?: string }) {
    this.password = resolvePassword(options?.password);
    this.storageKey = options?.storageKey ?? SESSION_KEY;
  }

  async getSession(): Promise<AuthSession> {
    if (typeof sessionStorage === "undefined") {
      return { authenticated: false };
    }
    try {
      const raw = sessionStorage.getItem(this.storageKey);
      if (!raw) return { authenticated: false };
      return JSON.parse(raw) as AuthSession;
    } catch {
      return { authenticated: false };
    }
  }

  async login(credentials: {
    password: string;
    username?: string;
  }): Promise<AuthSession> {
    if (credentials.password !== this.password) {
      throw new Error("Invalid password");
    }
    const session: AuthSession = {
      authenticated: true,
      displayName: credentials.username?.trim() || "Admin",
    };
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(this.storageKey, JSON.stringify(session));
    }
    return session;
  }

  async logout(): Promise<void> {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(this.storageKey);
    }
  }
}
