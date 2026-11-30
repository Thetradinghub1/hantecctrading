"use client";

import type { WithdrawalAsset } from "./withdrawalTypes";

type Props = {
  value: WithdrawalAsset;
  onChange: (asset: WithdrawalAsset) => void;
};

const assets: { symbol: WithdrawalAsset; name: string }[] = [
  { symbol: "BTC", name: "Bitcoin" },
  { symbol: "ETH", name: "Ethereum" },
  { symbol: "USDT", name: "Tether" },
];

export default function WithdrawalAssetPicker({ value, onChange }: Props) {
  return (
    <fieldset>
      <legend className="mb-2 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
        Cryptocurrency
      </legend>
      <div className="grid grid-cols-3 gap-2">
        {assets.map((asset) => {
          const active = value === asset.symbol;

          return (
            <button
              key={asset.symbol}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(asset.symbol)}
              className={`flex h-14 items-center justify-center rounded-xl border text-xs font-bold transition ${
                active
                  ? "border-[#0645F5] bg-[#0645F5] text-[#FFFFFF] shadow-[0_4px_16px_rgba(6,69,245,0.12)]"
                  : "border-slate-200 bg-[#F8FAFC] text-slate-600 hover:border-[#0645F5]/40 hover:text-[#3D70FF]"
              }`}
            >
              {asset.symbol}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
