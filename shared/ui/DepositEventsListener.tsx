"use client";

import { useDepositEvents, type DepositAudience } from "@/lib/useDepositEvents";

/** Renders nothing. Keeps one deposit stream open while the layout is mounted. */
export default function DepositEventsListener({
  audience,
}: {
  audience: DepositAudience;
}) {
  useDepositEvents(audience);
  return null;
}