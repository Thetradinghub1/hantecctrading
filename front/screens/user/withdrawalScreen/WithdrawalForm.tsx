"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  ShieldCheck,
} from "lucide-react";
import type { Withdrawal } from "@/features/withdrawals/types";

import WithdrawalAssetPicker from "./WithdrawalAssetPicker";
import { withdrawalNetworks } from "./withdrawalConfig";
import type {
  WithdrawalAsset,
  WithdrawalConfig,
  WithdrawalRequest,
} from "./withdrawalTypes";

type Props = {
  config: WithdrawalConfig;
  isSubmitting?: boolean;
  initialWithdrawal?: Withdrawal;
  initialDraft?: WithdrawalRequest;
  initialStep?: "details" | "review";
  onCancel?: () => void;
  onReview?: (request: WithdrawalRequest) => void;
  onBackFromReview?: () => void;
  onReset?: () => void;
  onSubmitted?: (withdrawal: Withdrawal) => void;
  onSubmit: (request: WithdrawalRequest) => Promise<Withdrawal>;
};

const formatUsd = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const gasFeeForAmount = (amountUsd: number) =>
  Math.ceil(amountUsd / 1000) * 100;

const assetNames: Record<WithdrawalAsset, string> = {
  BTC: "Bitcoin",
  ETH: "Ethereum",
  USDT: "Tether",
};

const addressPatterns: Record<WithdrawalAsset, RegExp> = {
  BTC: /^(?:[13][a-km-zA-HJ-NP-Z1-9]{25,34}|bc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71})$/,
  ETH: /^0x[a-fA-F0-9]{40}$/,
  USDT: /^T[1-9A-HJ-NP-Za-km-z]{33}$/,
};

const isValidAddress = (selectedAsset: WithdrawalAsset, address: string) => {
  if (selectedAsset === "BTC" && address.toLowerCase().startsWith("bc1")) {
    const hasMixedCase = address !== address.toLowerCase() && address !== address.toUpperCase();
    return !hasMixedCase && addressPatterns.BTC.test(address.toLowerCase());
  }
  return addressPatterns[selectedAsset].test(address);
};

export default function WithdrawalForm({
  config,
  isSubmitting = false,
  initialWithdrawal,
  initialDraft,
  initialStep = "details",
  onCancel,
  onReview,
  onBackFromReview,
  onReset,
  onSubmit,
}: Props) {
  const [step, setStep] = useState<
    "details" | "review" | "submitted"
  >(initialWithdrawal ? "submitted" : initialStep);
  const [fullName, setFullName] = useState(
    initialWithdrawal?.fullName ?? initialDraft?.fullName ?? config.fullName,
  );
  const [phone, setPhone] = useState(
    initialWithdrawal?.phoneNumber ?? initialDraft?.phone ?? config.phone,
  );
  const [asset, setAsset] = useState<WithdrawalAsset>(
    initialWithdrawal?.asset ?? initialDraft?.asset ?? "BTC",
  );
  const [network, setNetwork] = useState(
    initialWithdrawal?.network ??
      initialDraft?.network ??
      withdrawalNetworks.BTC[0],
  );
  const [amount, setAmount] = useState(
    initialWithdrawal?.amountUSD ??
      initialDraft?.amountUsd.toString() ??
      "",
  );
  const [payoutAddress, setPayoutAddress] = useState(
    initialWithdrawal?.destination ?? initialDraft?.payoutAddress ?? "",
  );
  const [submittedWithdrawal, setSubmittedWithdrawal] =
    useState<Withdrawal | null>(initialWithdrawal ?? null);
  const [error, setError] = useState("");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [gasFeeAcknowledged, setGasFeeAcknowledged] = useState(false);

  // The query behind initialWithdrawal is refreshed by the SSE stream, so show it
  // rather than the copy captured when this form mounted, which never updates.
  const shownWithdrawal = initialWithdrawal ?? submittedWithdrawal;
  const amountValue = Number(amount);
  const submittedAmountUsd = shownWithdrawal?.amountUSD?.trim()
    ? Number.isFinite(Number(shownWithdrawal.amountUSD))
      ? Number(shownWithdrawal.amountUSD)
      : null
    : Number.isFinite(amountValue) && amountValue > 0
      ? amountValue
      : null;
  const gasFeeUsd = gasFeeForAmount(amountValue);
  const networks = withdrawalNetworks[asset];
  const availableBalanceUsd = config.availableBalanceUsd;
  const amountExceedsBalance =
    amount.trim() !== "" &&
    Number.isFinite(availableBalanceUsd) &&
    Number.isFinite(amountValue) &&
    amountValue > availableBalanceUsd;

  const amountError = useMemo(() => {
    if (amount.trim() === "") return "";
    if (
      !/^\d{1,12}(?:\.\d{1,2})?$/.test(amount.trim()) ||
      !Number.isFinite(amountValue) ||
      amountValue <= 0
    ) {
      return "Enter a valid USD withdrawal amount with up to two decimal places.";
    }
    if (!Number.isFinite(availableBalanceUsd)) {
      return "Your shared USD balance is unavailable. Try again shortly.";
    }
    if (amountValue > availableBalanceUsd) {
      return "Amount exceeds your shared USD balance.";
    }
    return "";
  }, [amount, amountValue, availableBalanceUsd]);

  const phoneError =
    phone.trim().length <= 5
      ? "Enter a phone number with at least 6 characters."
      : "";
  const destinationIsValid = isValidAddress(asset, payoutAddress.trim());
  const validationMessage =
    fullName.trim().length <= 1
      ? "Enter your full name."
      : phoneError
        ? phoneError
        : amount.trim() === ""
          ? "Enter a withdrawal amount."
          : amountError
            ? amountError
            : !destinationIsValid
              ? `Enter a valid ${assetNames[asset]} wallet address for ${network}.`
              : !network
                ? "Select a network."
                : "";

  const request: WithdrawalRequest = {
    fullName: fullName.trim(),
    phone: phone.trim(),
    asset,
    network,
    amountUsd: amountValue,
    payoutAddress: payoutAddress.trim(),
  };

  const changeAsset = (nextAsset: WithdrawalAsset) => {
    setAsset(nextAsset);
    setNetwork(withdrawalNetworks[nextAsset][0]);
    setError("");
  };

  const clearValidationError = () => {
    if (error) setError("");
  };

  const continueToReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setShowValidationErrors(true);
    if (validationMessage) {
      setError(validationMessage);
      return;
    }
    setGasFeeAcknowledged(false);
    try {
      onReview?.(request);
      setStep("review");
    } catch (reviewError) {
      setError(
        reviewError instanceof Error
          ? reviewError.message
          : "The withdrawal review could not be saved.",
      );
    }
  };

  const confirmWithdrawal = async () => {
    if (!gasFeeAcknowledged) {
      setError("Please acknowledge the separate network gas-fee estimate.");
      return;
    }
    setError("");
    try {
      const withdrawal = await onSubmit(request);
      setSubmittedWithdrawal(withdrawal);
      setStep("submitted");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "The withdrawal could not be submitted.",
      );
      setStep("review");
    }
  };

  const reset = () => {
    setStep("details");
    setAmount("");
    setPayoutAddress("");
    setSubmittedWithdrawal(null);
    setError("");
    setShowValidationErrors(false);
    setGasFeeAcknowledged(false);
    onReset?.();
  };

  const activeStep =
    step === "details" ? 1 : step === "review" ? 2 : 3;

  return (
    <section className="w-full ">
      <div className="mb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#0645F5]/20 bg-[#0645F5]/10 text-[#3D70FF]">
            <ArrowRight size={19} />
          </span>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Withdraw Funds
          </h1>
        </div>
        <p className="mt-1 text-xs text-slate-600">
         The amount cannot exceed your available USD balance.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#FFFFFF] shadow-[0_18px_50px_rgba(0,0,0,0.18)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {step === "details"
                ? "Withdrawal details"
                : step === "review"
                  ? "Review withdrawal"
                  : "Withdrawal request"}
            </h2>
            <p className="mt-1 text-[10px] text-slate-500">
              {step === "details"
                ? "Enter your payout information"
                : step === "review"
                  ? "Review your details before submitting"
                  : "Your request has been recorded"}
            </p>
          </div>

          <div
            className="flex items-center gap-1.5"
            aria-label={`Step ${activeStep} of 3`}
          >
            {[1, 2, 3].map((number) => (
              <span
                key={number}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeStep === number
                    ? "w-5 bg-[#0645F5]"
                    : activeStep > number
                      ? "w-2 bg-[#0645F5]/60"
                      : "w-2 bg-white/[0.12]"
                }`}
              />
            ))}
          </div>
        </div>

        {step === "details" && (
          <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
            <form
              onSubmit={continueToReview}
              noValidate
              className="min-w-0 space-y-3 rounded-xl border border-slate-100 bg-[#FFFFFF] px-3 py-4 sm:px-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Full name
                  </span>
                  <input
                    value={fullName}
                    onChange={(event) => {
                      setFullName(event.target.value);
                      clearValidationError();
                    }}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-600 focus:border-[#0645F5]/60"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Phone
                  </span>
                  <input
                    value={phone}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      clearValidationError();
                    }}
                    placeholder="Phone number"
                    type="tel"
                    autoComplete="tel"
                    required
                    aria-invalid={showValidationErrors && Boolean(phoneError)}
                    aria-describedby={
                      showValidationErrors && phoneError
                        ? "withdrawal-phone-error"
                        : undefined
                    }
                    className={`h-10 w-full rounded-xl border bg-[#F8FAFC] px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-600 ${
                      showValidationErrors && phoneError
                        ? "border-rose-500 focus:border-rose-500"
                        : "border-slate-200 focus:border-[#0645F5]/60"
                    }`}
                  />
                  {showValidationErrors && phoneError && (
                    <span
                      id="withdrawal-phone-error"
                      className="mt-1 block text-xs text-rose-600"
                    >
                      {phoneError}
                    </span>
                  )}
                </label>
              </div>

              <WithdrawalAssetPicker
                value={asset}
                onChange={changeAsset}
              />

              <label className="block">
                <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  Network
                </span>
                <select
                  value={network}
                  onChange={(event) => {
                    setNetwork(event.target.value);
                    clearValidationError();
                  }}
                  className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-sm text-slate-900 outline-none transition focus:border-[#0645F5]/60"
                >
                  {networks.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  Amount (USD)
                </span>
                <div
                  className={`flex h-10 items-center rounded-xl border bg-[#F8FAFC] px-4 transition focus-within:border-[#0645F5]/60 ${
                    amountExceedsBalance
                      ? "animate-pulse border-rose-500 shadow-[0_0_14px_rgba(239,68,68,0.65)] motion-reduce:animate-none"
                      : amountError
                        ? "border-rose-400/50"
                        : "border-[#0645F5]/35"
                  }`}
                >
                  <span className="mr-2 text-base text-slate-500">$</span>
                  <input
                    value={amount}
                    onChange={(event) => {
                      setAmount(event.target.value);
                      clearValidationError();
                    }}
                    type="number"
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="0.00"
                    required
                    className="h-full w-full bg-transparent text-sm font-semibold text-slate-900 outline-none placeholder:text-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => setAmount(String(availableBalanceUsd))}
                    disabled={availableBalanceUsd <= 0}
                    className="ml-2 whitespace-nowrap text-[9px] font-bold uppercase tracking-wider text-[#0645F5] hover:text-[#3D70FF] disabled:opacity-40"
                  >
                    Max
                  </button>
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  Wallet address
                </span>
                <input
                  value={payoutAddress}
                  onChange={(event) => {
                    setPayoutAddress(event.target.value);
                    clearValidationError();
                  }}
                  placeholder={
                    asset === "BTC"
                      ? "Bitcoin address (bc1..., 1..., or 3...)"
                      : asset === "ETH"
                        ? "Ethereum address (0x...)"
                        : "TRON address (T...)"
                  }
                  required
                  maxLength={90}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-600 focus:border-[#0645F5]/60"
                />
              </label>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
                >
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse items-stretch gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex min-h-11 w-full min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-bold uppercase tracking-wider text-slate-700 transition hover:bg-slate-50 sm:h-10 sm:min-h-10 sm:flex-1"
                >
                  <ArrowLeft size={14} /> Cancel
                </button>
                <button
                  type="submit"
                  disabled={amountExceedsBalance || !Number.isFinite(availableBalanceUsd)}
                  className="inline-flex min-h-11 w-full min-w-0 items-center justify-center gap-2 rounded-xl bg-[#0645F5] px-3 text-xs font-bold uppercase tracking-wider text-[#FFFFFF] transition hover:bg-[#3D70FF] disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:min-h-10 sm:flex-1"
                >
                  Continue <ArrowRight size={14} />
                </button>
              </div>

              <p className="flex items-start gap-2 text-[10px] leading-5 text-slate-500">
                <Info size={13} className="mt-0.5 shrink-0 text-[#0645F5]" />
                Double-check the address. Withdrawals can&apos;t be reversed.
              </p>
            </form>

            <aside className="flex min-w-0 flex-col gap-3">
              <div className="rounded-2xl border border-[#0645F5]/20 bg-white p-3.5">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#3D70FF]">
                  Shared USD balance
                </p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                  {Number.isFinite(availableBalanceUsd)
                    ? `$${formatUsd(availableBalanceUsd)} USD`
                    : "Balance unavailable"}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Available for withdrawal regardless of the selected network.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                <div className="flex items-center gap-2 text-slate-900">
                  <ShieldCheck size={16} className="text-[#0645F5]" />
                  <h3 className="text-sm font-semibold">Withdrawal security</h3>
                </div>
                <ul className="mt-4 space-y-2 text-[11px] leading-5 text-slate-600">
                  <li className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0645F5]" />
                    Use a wallet address for the selected network.
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0645F5]" />
                    Double-check every character before continuing.
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0645F5]" />
                    Your request may be reviewed before processing.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">
                  How it works
                </p>
                <div className="mt-3 space-y-3">
                  {[
                    [
                      "01",
                      "Enter details",
                      "Choose an asset, network and wallet address.",
                    ],
                    [
                      "02",
                      "Review fees",
                      "Check the request and gas-fee estimate.",
                    ],
                    [
                      "03",
                      "Confirm request",
                      "Submit it and track its review status.",
                    ],
                  ].map(([number, title, description]) => (
                    <div key={number} className="flex gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0645F5]/10 text-[10px] font-bold text-[#3D70FF]">
                        {number}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-slate-700">
                          {title}
                        </p>
                        <p className="mt-1 text-[10px] leading-4 text-slate-500">
                          {description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        )}

        {step === "review" && (
          <div className="space-y-5 px-5 py-6 sm:px-7 sm:py-7">
            <div className="rounded-xl border border-[#0645F5]/15 bg-white p-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
                Withdrawal amount
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                ${formatUsd(amountValue)}
              </p>
              <p className="mt-1 text-xs text-[#3D70FF]">
                {assetNames[asset]} · {network}
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-amber-950">
                  Estimated network gas fee
                </p>
                <p className="text-lg font-bold tabular-nums text-amber-950">
                  ${formatUsd(gasFeeUsd)}
                </p>
              </div>
              <p className="mt-1 text-xs leading-5 text-amber-900">
                The estimate increases by $100 for each $1,000 withdrawal
                bracket or part of one.
              </p>
              <p className="mt-2 text-xs leading-5 text-amber-900">
                This is an estimate based on your withdrawal amount. It is
                separate from the requested amount and is not collected or
                deducted by this app.
              </p>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <input
                type="checkbox"
                checked={gasFeeAcknowledged}
                onChange={(event) =>
                  setGasFeeAcknowledged(event.target.checked)
                }
                aria-required="true"
                className="mt-1 h-4 w-4 shrink-0 accent-amber-700"
              />
              <span>
                <span className="block font-semibold">
                  I understand the network fee is separate
                </span>
                <span className="mt-1 block text-xs leading-5 text-amber-900">
                  The estimate above is not added to my withdrawal or deducted
                  from my USD balance.
                </span>
              </span>
            </label>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">
              {[
                ["Full name", fullName],
                ["Phone", phone],
                ["Asset", asset],
                ["Network", network],
                ["Wallet address", payoutAddress],
                ["Amount", `$${formatUsd(amountValue)}`],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3.5">
                  <span className="text-[10px] text-slate-500">{label}</span>
                  <span className={`max-w-full break-all text-xs text-slate-700 sm:text-right ${label === "Wallet address" ? "font-mono" : ""}`}>
                    {value}
                  </span>
                </div>
              ))}
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}

            <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/70 p-3 text-[10px] leading-5 text-slate-600">
              <ShieldCheck size={14} className="mt-0.5 shrink-0 text-blue-600" />
              Withdrawals are sent on-chain and can&apos;t be reversed.
            </div>

            <div className="flex flex-col-reverse items-stretch gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setGasFeeAcknowledged(false);
                  onBackFromReview?.();
                  setStep("details");
                }}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-bold uppercase tracking-wider text-slate-700 transition hover:bg-slate-50 sm:h-10 sm:min-h-10 sm:flex-1"
              >
                <ArrowLeft size={14} /> Back
              </button>
              <button
                type="button"
                onClick={() => void confirmWithdrawal()}
                disabled={isSubmitting || !gasFeeAcknowledged}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0645F5] px-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#3D70FF] disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:min-h-10 sm:flex-1"
              >
                {isSubmitting ? "Submitting..." : "Confirm withdrawal"}{" "}
                <CheckCircle2 size={14} />
              </button>
            </div>
          </div>
        )}

        {step === "submitted" && shownWithdrawal && (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
              <CheckCircle2 size={27} />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Request submitted
            </h3>
            <p className="mt-2 max-w-sm text-xs leading-5 text-slate-600">
              Your withdrawal request was submitted successfully. Its current
              status is{" "}
              <span className="font-semibold capitalize">
                {shownWithdrawal.status}
              </span>
              . You can track updates in your withdrawal history.
            </p>
            <div className="mt-5 w-full max-w-md rounded-xl border border-slate-200 bg-[#FFFFFF] p-4 text-left">
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Requested amount
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {submittedAmountUsd === null
                  ? "USD amount unavailable"
                  : `$${formatUsd(submittedAmountUsd)} USD`}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {shownWithdrawal.asset} · {shownWithdrawal.network}
              </p>
              <p
                className={`mt-1 text-xs font-semibold capitalize ${
                  shownWithdrawal.status === "approved"
                    ? "text-emerald-700"
                    : shownWithdrawal.status === "rejected"
                      ? "text-rose-700"
                      : "text-amber-700"
                }`}
              >
                Status: {shownWithdrawal.status}
              </p>
            </div>
            <button
              type="button"
              onClick={reset}
              className="mt-6 h-11 rounded-xl bg-[#0645F5] px-6 text-xs font-bold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#3D70FF]"
            >
              Make another withdrawal
            </button>
          </div>
        )}
      </div>
    </section>
  );
}