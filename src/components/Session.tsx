"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { PublicEntry } from "@/lib/entry";

type Auth = "x" | "dev" | "off";
type Result = { error?: string };
type SessionValue = {
  ready: boolean;
  auth: Auth;
  entry: PublicEntry | null;
  notice: string | null;
  connect: () => void;
  devConnect: (handle: string) => Promise<Result>;
  disconnect: () => Promise<void>;
  task: (body: Record<string, unknown>) => Promise<Result>;
};

const Ctx = createContext<SessionValue | null>(null);
export const useSession = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSession outside SessionProvider");
  return v;
};

const AUTH_ERRORS: Record<string, string> = {
  cancelled: "You cancelled the X sign-in. Try again whenever you're ready.",
  expired: "That took too long. Please connect again.",
  handle_taken: "That handle is linked to a different X account.",
  list_full: "The list and the waitlist are both full.",
  rate_limited: "Too many tries. Wait a few minutes and try again.",
  unavailable: "Sign-ups aren't open yet.",
  x_failed: "X didn't respond properly. Please try again.",
};

async function post(url: string, body?: unknown): Promise<{ entry?: PublicEntry; error?: string }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    return await res.json();
  } catch {
    return { error: "That didn't go through. Check your connection and try again." };
  }
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [auth, setAuth] = useState<Auth>("off");
  const [entry, setEntry] = useState<PublicEntry | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    // Messages from the X redirect, then tidy the address bar
    const q = new URLSearchParams(location.search);
    const err = q.get("auth_error");
    if (err || q.has("connected")) history.replaceState(null, "", location.pathname);
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => {
        setAuth(d.auth);
        setEntry(d.entry);
      })
      .catch(() => {})
      .finally(() => {
        setNotice(err ? (AUTH_ERRORS[err] ?? AUTH_ERRORS.x_failed) : null);
        setReady(true);
      });
  }, []);

  const connect = useCallback(() => {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- an API route that redirects to X, not a page
    location.href = "/api/auth/x/start";
  }, []);
  const send = useCallback(async (url: string, body: unknown) => {
    const d = await post(url, body);
    if (d.entry) setEntry(d.entry);
    return { error: d.error };
  }, []);
  const devConnect = useCallback((handle: string) => send("/api/auth/dev", { handle }), [send]);
  const task = useCallback((body: Record<string, unknown>) => send("/api/task", body), [send]);
  const disconnect = useCallback(async () => {
    await post("/api/auth/logout");
    setEntry(null);
  }, []);

  return <Ctx.Provider value={{ ready, auth, entry, notice, connect, devConnect, disconnect, task }}>{children}</Ctx.Provider>;
}
