"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  BriefcaseBusiness,
  Copy,
  ExternalLink,
} from "lucide-react";
import { useState } from "react";
import type { Transaction } from "./transactionTypes";

type Props = {
  transaction: Transaction;
};

const typeIcon = {
  Deposit: ArrowDownLeft,
  Withdrawal: ArrowUpRight,
  Investment: BriefcaseBusiness,
  "Copy Trade": ArrowLeftRight,
};

const statusStyle = {
  Pending: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  Successful: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  Failed: "border-rose-400/20 bg-rose-400/10 text-rose-300",
};

const money = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function TransactionRow({ transaction }: Props) {
  const [copied, setCopied] = useState(false);
  const Icon = typeIcon[transaction.type];

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(transaction.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  const date = new Date(transaction.createdAt);

  return (
    <tr className="group border-t border-white/[0.06] transition hover:bg-white/[0.025]">
      <td className="px-5 py-4">
        <button
          type="button"
          onClick={copyId}
          title="Copy transaction ID"
          className="inline-flex items-center gap-2 font-mono text-xs text-slate-700 transition hover:text-[#3D70FF]"
        >
          <span>
            {transaction.id.slice(0, 12)}
            {transaction.id.length > 12 ? "…" : ""}
          </span>
          {copied ? (
            <span className="text-[9px] text-emerald-400">Copied</span>
          ) : (
            <Copy
              size={11}
              className="text-stone-600 opacity-0 transition group-hover:opacity-100"
            />
          )}
        </button>
      </td>

      <td className="px-5 py-4">
        <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#0645F5]/15 bg-[#0645F5]/[0.07] text-[#0645F5]">
            <Icon size={13} />
          </span>
          {transaction.type}
        </span>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm font-bold tabular-nums text-slate-900">
          {transaction.amountUsd === null
            ? "USD amount unavailable"
            : `$${money(transaction.amountUsd)} USD`}
        </p>
      </td>

      <td className="px-5 py-4">
        <span className="rounded-md border border-slate-200 bg-white/[0.035] px-2 py-1 text-[10px] font-semibold tracking-wide text-slate-700">
          {transaction.asset}
        </span>
      </td>

      <td className="px-5 py-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-bold ${statusStyle[transaction.status]}`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              transaction.status === "Pending"
                ? "bg-blue-400"
                : transaction.status === "Successful"
                  ? "bg-emerald-300"
                  : "bg-rose-300"
            }`}
          />
          {transaction.status}
        </span>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600">
        {date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
        <span className="ml-2 text-slate-500">
          {date.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          })}
        </span>
      </td>

      <td className="px-4 py-4 text-right">
        <button
          type="button"
          aria-label={`View ${transaction.id}`}
          className="rounded-lg p-2 text-stone-600 transition hover:bg-slate-100 hover:text-[#3D70FF]"
        >
          <ExternalLink size={14} />
        </button>
      </td>
    </tr>
  );
}
