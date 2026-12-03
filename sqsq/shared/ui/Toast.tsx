"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, X } from "lucide-react";

/** Small self-dismissing success toast. Render it with a message to show it; pass null to hide it. */
export default function Toast({
  message,
  onClose,
  duration = 6000,
}: {
  message: string | null;
  onClose: () => void;
  duration?: number;
}) {
  // Keep the latest onClose without restarting the timer on every parent render.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => closeRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [message, duration]);

  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-6 z-50 mx-auto flex max-w-md items-start gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-sm text-slate-800 shadow-[0_18px_50px_rgba(15,23,42,0.18)] sm:left-auto sm:right-6 sm:mx-0"
    >
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
      <p className="flex-1 leading-5">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss"
        className="shrink-0 text-slate-400 hover:text-slate-700"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}