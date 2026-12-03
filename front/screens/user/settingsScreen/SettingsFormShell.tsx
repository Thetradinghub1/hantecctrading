"use client";

import type { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  submitLabel: string;
  saved?: boolean;
};

export default function SettingsFormShell({
  eyebrow,
  title,
  description,
  children,
  onSubmit,
  submitLabel,
  saved,
}: Props) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-slate-200 bg-[#FFFFFF] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-1 border-b border-slate-100 pb-5">
        <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#0645F5]">
          {eyebrow}
        </p>
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="text-xs text-slate-600">{description}</p>
      </div>

      <div className="space-y-5 py-6">{children}</div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        {saved ? (
          <span
            role="status"
            className="inline-flex items-center gap-2 text-[11px] text-emerald-400"
          >
            <CheckCircle2 size={14} /> Changes saved
          </span>
        ) : (
          <span className="text-[10px] text-slate-500">
            Your changes are not saved to an account until API integration.
          </span>
        )}

        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0645F5] px-5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:bg-[#3D70FF]"
        >
          {saved ? "Save changes" : submitLabel}
        </button>
      </div>
    </form>
  );
}
