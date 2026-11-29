"use client";

import { Wallet } from "lucide-react";

type Props = {
  balance: number;
};

export default function WithdrawalBalance({ balance }: Props) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#0645F5]/15 bg-[#FFFFFF] px-4 py-4">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#0645F5]/15 bg-[#0645F5]/[0.08] text-[#0645F5]">
          <Wallet size={15} />
        </span>
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-600">
            Available balance
          </p>
          <p className="mt-0.5 text-[10px] text-slate-500">
            Funds available to withdraw
          </p>
        </div>
      </div>
      <p className="text-sm font-bold tabular-nums text-[#3D70FF]">
        $
        {balance.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </p>
    </div>
  );
}
