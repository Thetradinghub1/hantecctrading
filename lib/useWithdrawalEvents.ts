"use client";

import { useEffect, useState } from "react";
import api from "@/shared/api/axios";

export type WithdrawalAudience = "user" | "admin";

const STREAM_URL: Record<WithdrawalAudience, string> = {
  user: "/api/v1/withdrawals/events",
  admin: "/api/v1/admin/withdrawals/events",
};

// Uses the same-origin Next.js API proxy and existing session cookies.
export function useWithdrawalEvents(
  onChange: () => void,
  audience: WithdrawalAudience = "user",
) {
  const [live, setLive] = useState(false);

  useEffect(() => {
    let disposed = false;
    let source: EventSource | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let connected = false;
    let lastSignal = Date.now();

    const connect = () => {
      if (disposed) return;

      lastSignal = Date.now();
      source = new EventSource(STREAM_URL[audience]);

      source.addEventListener("ready", () => {
        connected = true;
        lastSignal = Date.now();
        setLive(true);
        onChange();
      });

      source.addEventListener("heartbeat", () => {
        lastSignal = Date.now();
      });

      source.addEventListener("withdrawal.updated", () => {
        lastSignal = Date.now();
        onChange();
      });

      source.onerror = reconnect;
    };

    function reconnect() {
      if (disposed || retry !== undefined) return;

      source?.close();
      connected = false;
      setLive(false);

      retry = setTimeout(async () => {
        try {
          // The shared API helper handles session renewal when possible.
          await api.get("/api/v1/balance");
        } catch {
          // Keep the periodic refresh fallback active while disconnected.
        }

        retry = undefined;
        if (!disposed) connect();
      }, 3000);
    }

    connect();

    const fallback = setInterval(() => {
      if (disposed) return;

      const stale = Date.now() - lastSignal > 15_000;
      if (!connected || stale) onChange();
      if (stale && retry === undefined) reconnect();
    }, 15_000);

    return () => {
      disposed = true;
      source?.close();
      if (retry !== undefined) clearTimeout(retry);
      clearInterval(fallback);
    };
  }, [onChange, audience]);

  return live;
}
