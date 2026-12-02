"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWithdrawalEvents } from "@/lib/useWithdrawalEvents";

/**
 * Renders nothing. Keeps one withdrawal stream open for every user page, so an
 * admin approving, rejecting or completing a withdrawal refreshes the dashboard
 * balances and pending amounts wherever the user currently is.
 */
export default function WithdrawalEventsListener() {
  const qc = useQueryClient();
  const refresh = useCallback(() => {
    void qc.invalidateQueries({ queryKey: ["withdrawals"] });
    void qc.invalidateQueries({ queryKey: ["wallets"] });
    void qc.invalidateQueries({ queryKey: ["dashboard"] });
    void qc.invalidateQueries({ queryKey: ["transactions"] });
  }, [qc]);
  useWithdrawalEvents(refresh);
  return null;
}
