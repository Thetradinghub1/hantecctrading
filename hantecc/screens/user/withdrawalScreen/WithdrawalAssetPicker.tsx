"use client";

import type { WithdrawalAsset } from "./withdrawalTypes";

type Props = {
  value: WithdrawalAsset;
  onChange: (asset: WithdrawalAsset) => void;
  balancesUsd?: Partial<Record<WithdrawalAsset, number>>;
  amountExceedsBalance?: boolean;
};

const assets: { symbol: WithdrawalAsset; name: string }[] = [
  { symbol: "BTC", name: "Bitcoin" },
  { symbol: "ETH", name: "Ethereum" },
  { symbol: "USDT", name: "Tether" },
];

const formatUsd = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function WithdrawalAssetPicker({
  value,
  onChange,
  balancesUsd,
  amountExceedsBalance = false,
}: Props) {
  return (
    <fieldset>
      <legend className="mb-2 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
        Cryptocurrency
      </legend>
      <div className="grid grid-cols-3 gap-2">
        {assets.map((asset) => {
          const active = value === asset.symbol;
          const balanceUsd = balancesUsd?.[asset.symbol];

          return (
            <button
              key={asset.symbol}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(asset.symbol)}
              className={`flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl border text-xs font-bold transition ${
                active && amountExceedsBalance
                  ? "border-rose-500 bg-rose-50 text-rose-700 shadow-[0_0_12px_rgba(239,68,68,0.35)]"
                  : active
                    ? "border-[#0645F5] bg-[#0645F5] text-[#FFFFFF] shadow-[0_4px_16px_rgba(6,69,245,0.12)]"
                    : "border-slate-200 bg-[#F8FAFC] text-slate-600 hover:border-[#0645F5]/40 hover:text-[#3D70FF]"
              }`}
            >
              <span>{asset.symbol}</span>
              <span
                className={`text-[9px] font-medium tabular-nums ${
                  active && amountExceedsBalance
                    ? "text-rose-700 motion-safe:animate-pulse"
                    : active
                      ? "text-white/80"
                      : "text-slate-500"
                }`}
              >
                {balanceUsd === undefined
                  ? "—"
                  : `$${formatUsd(balanceUsd)}`}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
