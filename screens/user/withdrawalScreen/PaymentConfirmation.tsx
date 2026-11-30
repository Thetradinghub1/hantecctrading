"use client";

import { useState } from "react";
import { Check, Copy, ShieldCheck, X, Wallet, Loader2 } from "lucide-react";
import { useDepositAssets } from "@/features/deposits/hooks";
import type { Asset } from "@/features/wallets/types";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  withdrawalAmountUsd: number;
  selectedAsset: Asset; // <-- Added selectedAsset prop
  isSubmitting?: boolean;
};

function calculateGasFee(amountUsd: number): number {
  if (!Number.isFinite(amountUsd) || amountUsd <= 0) return 0;
  return (Math.floor(amountUsd / 1000) + 1) * 100;
}

export default function PaymentConfirmation({
  isOpen,
  onClose,
  onConfirm,
  withdrawalAmountUsd,
  selectedAsset,
  isSubmitting = false,
}: Props) {
  const [copied, setCopied] = useState(false);
  const assets = useDepositAssets();

  if (!isOpen) return null;

  const gasFeeUsd = calculateGasFee(withdrawalAmountUsd);

  // Find the address that matches the user's selected asset
  const targetAddress = assets.data?.find((item) => item.asset === selectedAsset);

  const handleCopy = async () => {
    if (!targetAddress?.label) return;
    try {
      await navigator.clipboard.writeText(targetAddress.label);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="withdrawal-confirmation-title"
        className="relative w-full max-w-[380px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
        >
          <X size={17} />
        </button>

        <div className="p-5">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2
                id="withdrawal-confirmation-title"
                className="text-sm font-bold text-slate-900"
              >
                Confirm Gas Fee
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Pay the network gas fee to proceed
              </p>
            </div>
          </div>

          {/* Gas Fee Amount */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-500">
              <Wallet size={15} />
              <span className="text-xs font-medium">
                Required Gas Fee
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              ${gasFeeUsd.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              <span className="ml-1 text-sm font-medium text-slate-500">
                USD
              </span>
            </p>
          </div>

          {/* Address Section */}
          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {selectedAsset} Address {targetAddress?.network ? `(${targetAddress.network})` : ""}
            </p>
            
            <div className="flex items-center gap-2 rounded bg-white p-1.5 px-2 border border-slate-200 min-h-[38px]">
              {assets.isPending ? (
                <div className="flex flex-1 items-center gap-2 text-slate-400 text-xs py-1">
                  <Loader2 size={14} className="animate-spin" />
                  Fetching address...
                </div>
              ) : targetAddress?.label ? (
                <>
                  <code className="flex-1 break-all text-[11px] font-mono text-slate-700 leading-tight">
                    {targetAddress.label}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="shrink-0 rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                    aria-label="Copy address"
                  >
                    {copied ? (
                      <Check size={14} className="text-emerald-500" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                </>
              ) : (
                <span className="text-xs text-rose-500 flex-1 py-1">
                  No {selectedAsset} address available. Please contact support.
                </span>
              )}
            </div>
          </div>

          {/* Information */}
          <div className="mt-4 rounded-lg bg-blue-50 p-3">
            <p className="text-xs leading-relaxed text-blue-800">
              Please send exactly <strong>${gasFeeUsd.toFixed(2)}</strong> worth of {selectedAsset} to the address above. 
              Your withdrawal will be processed once the gas fee is confirmed. You can track its status in your history.
            </p>
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={onConfirm}
              disabled={isSubmitting || gasFeeUsd <= 0 || !targetAddress?.label || assets.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0645F5] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#3D70FF] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Processing...
                </>
              ) : (
                <>
                  I have paid
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 disabled:opacity-50"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}