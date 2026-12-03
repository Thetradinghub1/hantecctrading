"use client";

import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
};

export default function FormField({
  label,
  hint,
  id,
  className = "",
  ...props
}: Props) {
  return (
    <label className="block min-w-0" htmlFor={id}>
      <span className="mb-2 block text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </span>
      <input
        id={id}
        className={`h-11 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-600 focus:border-[#0645F5]/50 focus:ring-2 focus:ring-[#0645F5]/[0.06] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
        {...props}
      />
      {hint && (
        <span className="mt-2 block text-[10px] text-slate-500">{hint}</span>
      )}
    </label>
  );
}
