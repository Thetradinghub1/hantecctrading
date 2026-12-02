"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useWithdrawalEvents,
  type WithdrawalAudience,
} from "@/lib/useWithdrawalEvents";

/**
 * Renders nothing. Keeps one withdrawal stream open for every user page, so an
 * admin approving or rejecting a withdrawal refreshes the dashboard
 * balances and pending amounts wherever the user currently is.
 */
export default function WithdrawalEventsListener({
  audience = "user",
}: {
  audience?: WithdrawalAudience;
}) {
  const qc = useQueryClient();
  const refresh = useCallback(() => {
    if (audience === "admin") {
      void qc.invalidateQueries({ queryKey: ["admin", "withdrawals"] });
      void qc.invalidateQueries({ queryKey: ["admin", "transactions"] });
      void qc.invalidateQueries({ queryKey: ["dashboard", "admin"] });
      return;
    }
    void qc.invalidateQueries({ queryKey: ["withdrawals"] });
    void qc.invalidateQueries({ queryKey: ["wallets"] });
    void qc.invalidateQueries({ queryKey: ["dashboard"] });
    void qc.invalidateQueries({ queryKey: ["all-dashboard-data"] });
    void qc.invalidateQueries({ queryKey: ["transactions"] });
  }, [qc, audience]);
  useWithdrawalEvents(refresh, audience);
  return null;
}
