"use client";

import { useEffect, useState } from "react";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import api from "@/shared/api/axios";

export type DepositAudience = "user" | "admin";

const STREAM_URL: Record<DepositAudience, string> = {
  user: "/api/v1/deposits/events",
  admin: "/api/v1/admin/deposits/events",
};

// The stream only sends a change hint, so refetch everything a deposit can touch.
function refreshDepositData(qc: QueryClient, audience: DepositAudience) {
  if (audience === "admin") {
    void qc.invalidateQueries({ queryKey: ["admin", "deposits"] });
    void qc.invalidateQueries({ queryKey: ["admin", "transactions"] });
    void qc.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    return;
  }
  void qc.invalidateQueries({ queryKey: ["wallets"] });
  void qc.invalidateQueries({ queryKey: ["dashboard"] });
  void qc.invalidateQueries({ queryKey: ["transactions"] });
  // Deposit history and details, but not the static asset/address lookups.
  void qc.invalidateQueries({
    predicate: ({ queryKey }) =>
      queryKey[0] === "deposits" &&
      queryKey[1] !== "assets" &&
      queryKey[1] !== "address",
  });
}

// Addresses are set by an admin, so refetch them on their own event, and again
// whenever the stream (re)connects, since a change sent while offline is missed.
function refreshDepositAddresses(qc: QueryClient) {
  void qc.invalidateQueries({
    predicate: ({ queryKey }) =>
      queryKey[0] === "deposits" &&
      (queryKey[1] === "assets" || queryKey[1] === "address"),
  });
  void qc.invalidateQueries({ queryKey: ["all-dashboard-data"] });
}

/**
 * Subscribes to the deposit SSE stream through the same-origin proxy and
 * invalidates the React Query caches so balances and deposit lists refetch
 * everywhere they are shown. Falls back to a 15s refresh while disconnected.
 * Returns true while the stream is healthy.
 */
export function useDepositEvents(audience: DepositAudience) {
  const qc = useQueryClient();
  const [live, setLive] = useState(false);

  useEffect(() => {
    let disposed = false;
    let source: EventSource | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let connected = false;
    let lastSignal = Date.now();

    const refresh = () => {
      refreshDepositData(qc, audience);
      if (audience === "user") refreshDepositAddresses(qc);
    };

    const connect = () => {
      if (disposed) return;
      lastSignal = Date.now();
      source = new EventSource(STREAM_URL[audience]);

      source.addEventListener("ready", () => {
        connected = true;
        lastSignal = Date.now();
        setLive(true);
        refresh();
      });
      source.addEventListener("heartbeat", () => {
        lastSignal = Date.now();
      });
      source.addEventListener("deposit.updated", () => {
        lastSignal = Date.now();
        refreshDepositData(qc, audience);
      });
      source.addEventListener("deposit.address.updated", () => {
        lastSignal = Date.now();
        refreshDepositAddresses(qc);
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
          // Goes through the shared helper, which renews the session on 401.
          await api.get("/api/v1/users/me");
        } catch {
          // The polling fallback below keeps data fresh while offline.
        }
        retry = undefined;
        if (!disposed) connect();
      }, 3000);
    }

    connect();

    const fallback = setInterval(() => {
      if (disposed) return;
      const stale = Date.now() - lastSignal > 15_000;
      if (!connected || stale) refresh();
      if (stale && retry === undefined) reconnect();
    }, 15_000);

    return () => {
      disposed = true;
      source?.close();
      if (retry !== undefined) clearTimeout(retry);
      clearInterval(fallback);
    };
  }, [qc, audience]);

  return live;
}