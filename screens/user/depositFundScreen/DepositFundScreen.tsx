"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clipboard,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import {
  useDepositAssets,
  useCreateDeposit,
  useDeposit,
  useSubmitDeposit,
} from "@/features/deposits/hooks";
import type { Asset } from "@/features/wallets/types";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";

const formatUsd = (value: string | undefined) => {
  const amount = Number(value);
  return value?.trim() && Number.isFinite(amount)
    ? `$${amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} USD`
    : "USD amount unavailable";
};

export default function DepositFundScreen() {
  const [asset, setAsset] = useState<Asset>("BTC");
  const [amountUSD, setAmountUSD] = useState("");
  const [depositId, setDepositId] = useState("");
  const [urlReady, setUrlReady] = useState(false);
  const [flowError, setFlowError] = useState("");
  const [copied, setCopied] = useState(false);
  const queryClient = useQueryClient();
  const assets = useDepositAssets();
  const createDeposit = useCreateDeposit();
  const depositQuery = useDeposit(depositId);

  const submitDeposit = useSubmitDeposit();
  const amountUsdIsValid =
    /^\d{1,12}(?:\.\d{1,2})?$/.test(amountUSD.trim()) &&
    Number(amountUSD) > 0;
  const deposit = depositQuery.data ?? null;
  const submitted = Boolean(deposit && deposit.status !== "draft");
  const selectedAsset = assets.data?.find((item) => item.asset === asset);
  const isRestoringDeposit =
    !urlReady ||
    (Boolean(depositId) && depositQuery.isPending && !depositQuery.data);
  const activeStep = submitted ? 3 : deposit || depositId ? 2 : 1;

  useEffect(() => {
    function syncDepositFromUrl() {
      const params = new URLSearchParams(window.location.search);
      setDepositId(params.get("depositId") ?? "");
      setUrlReady(true);
    }
    syncDepositFromUrl();
    window.addEventListener("popstate", syncDepositFromUrl);
    return () => window.removeEventListener("popstate", syncDepositFromUrl);
  }, []);

  function updateDepositUrl(
    id: string | null,
    step?: "transfer" | "confirmation",
    replace = false,
  ) {
    const url = new URL(window.location.href);
    if (id) {
      url.searchParams.set("depositId", id);
      if (step) url.searchParams.set("step", step);
    } else {
      url.searchParams.delete("depositId");
      url.searchParams.delete("step");
    }
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    setDepositId(id ?? "");
    setUrlReady(true);
  }

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFlowError("");
    if (!amountUsdIsValid) {
      setFlowError(
        "Enter a positive USD amount with up to two decimal places.",
      );
      return;
    }
    try {
      const draft = await createDeposit.mutateAsync({ asset, amountUSD });
      // Never show an address if the API response does not match the asset
      // the user selected. The label is displayed verbatim from this response.
      if (draft.asset !== asset) {
        setFlowError(
          `The server returned a ${draft.asset} deposit for your ${asset} request. No address was shown. Please try again or contact support.`,
        );
        return;
      }
      queryClient.setQueryData(["deposits", draft._id], draft);
      updateDepositUrl(draft._id, "transfer");
      setCopied(false);
    } catch {
      // The form displays the API error.
    }
  }

  async function confirmTransfer() {
    if (!deposit) return;
    try {
      const result = await submitDeposit.mutateAsync(deposit._id);
      queryClient.setQueryData(["deposits", result._id], result);
      updateDepositUrl(result._id, "confirmation", true);
    } catch {
      // Keep the transfer instructions visible so submission can be retried.
    }
  }

  function resetFlow() {
    updateDepositUrl(null, undefined, true);
    setFlowError("");
    setCopied(false);
    setAmountUSD("");
    createDeposit.reset();
    submitDeposit.reset();
  }

  async function copyAddress() {
    if (!deposit?.label) return;
    try {
      await navigator.clipboard.writeText(deposit.label);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="w-full">
      <div className="mb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#0645F5]/20 bg-[#0645F5]/10 text-[#3D70FF]">
            <ArrowDownLeft size={19} />
          </span>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Deposit Funds
          </h1>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Choose a network asset and enter the deposit amount in USD. The
          backend handles the asset conversion.
        </p>
      </div>

      {assets.isPending && (
        <LoadingIndicator label="Loading deposit assets…" className="mb-3" />
      )}
      {assets.error && (
        <p
          role="alert"
          className="mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
        >
          {assets.error.message}
        </p>
      )}
      {depositQuery.error && depositId && (
        <div
          role="alert"
          className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
        >
          <span>{depositQuery.error.message}</span>
          <button
            type="button"
            onClick={resetFlow}
            className="font-semibold underline"
          >
            Start a new deposit
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.10)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {submitted
                ? "Deposit request"
                : deposit
                  ? "Transfer details"
                  : "Deposit details"}
            </h2>
            <p className="mt-1 text-[10px] text-slate-500">
              {submitted
                ? "Your transfer has been sent for review"
                : deposit
                  ? "Send the exact amount to the address below"
                  : "Choose an asset and enter the amount to deposit"}
            </p>
          </div>
          <div
            className="flex items-center gap-1.5"
            aria-label={`Step ${activeStep} of 3`}
          >
            {[1, 2, 3].map((number) => (
              <span
                key={number}
                className={`h-2 rounded-full transition-all duration-300 ${activeStep === number
                    ? "w-5 bg-[#0645F5]"
                    : activeStep > number
                      ? "w-2 bg-[#0645F5]/60"
                      : "w-2 bg-slate-200"
                  }`}
              />
            ))}
          </div>
        </div>

        {isRestoringDeposit ? (
          <div className="p-8">
            <LoadingIndicator label="Restoring your deposit request…" />
          </div>
        ) : !deposit && (
          <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
            <form
              onSubmit={create}
              className="min-w-0 space-y-3 rounded-xl border border-slate-100 bg-white px-3 py-4 sm:px-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Asset
                  </span>
                  <select
                    value={asset}
                    onChange={(event) => setAsset(event.target.value as Asset)}
                    required
                    className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-sm text-slate-900 outline-none transition focus:border-[#0645F5]/60"
                  >
                    {(assets.data ?? []).map((item) => (
                      <option key={item.asset} value={item.asset}>
                        {item.asset} · {item.network}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Amount (USD)
                  </span>
                  <div className="flex h-10 items-center rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 transition focus-within:border-[#0645F5]/60">
                    <span className="mr-2 text-sm text-slate-500">$</span>
                    <input
                      value={amountUSD}
                      onChange={(event) => {
                        setAmountUSD(event.target.value);
                        setFlowError("");
                      }}
                      type="number"
                      min="0.01"
                      step="0.01"
                      inputMode="decimal"
                      placeholder="0.00"
                      required
                      className="h-full w-full bg-transparent text-sm font-semibold text-slate-900 outline-none placeholder:text-slate-400"
                    />
                  </div>
                </label>
              </div>

              {createDeposit.error && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
                >
                  {createDeposit.error.message}
                </p>
              )}
              {flowError && (
                <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {flowError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-3 sm:flex-row">
                <button
                  type="button"
                  onClick={resetFlow}
                  className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-700 transition hover:bg-slate-50 sm:h-10 sm:flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    createDeposit.isPending ||
                    assets.isPending ||
                    !assets.data?.length ||
                    !amountUsdIsValid
                  }
                  className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0645F5] text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#3D70FF] disabled:opacity-50 sm:h-10 sm:flex-1"
                >
                  {createDeposit.isPending ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight size={14} />
                  )}
                  {createDeposit.isPending ? "Preparing address…" : "Continue"}
                </button>
              </div>

              <p className="flex items-start gap-2 text-[10px] leading-5 text-slate-500">
                <ShieldCheck size={13} className="mt-0.5 shrink-0 text-[#0645F5]" />
                Use the selected network. The deposit amount is entered and
                processed in USD.
              </p>
            </form>

            <aside className="flex min-w-0 flex-col gap-3">
              <div className="rounded-2xl border border-[#0645F5]/20 bg-white p-3.5">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#3D70FF]">
                  Deposit summary
                </p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                  ${Number(amountUSD || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {asset} · {selectedAsset?.network ?? "Select a network"}
                </p>
                <div className="mt-3 h-px bg-slate-100" />
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Address</span>
                  <span className="font-semibold text-slate-800">
                    Provided next
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                <div className="flex items-center gap-2 text-slate-900">
                  <ShieldCheck size={16} className="text-[#0645F5]" />
                  <h3 className="text-sm font-semibold">How it works</h3>
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    ["01", "Get address", "Create your deposit request."],
                    ["02", "Transfer funds", "Use the displayed network and amount."],
                    ["03", "Confirm transfer", "We mark it pending for review."],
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

        {deposit && !submitted && (
          <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
            <div className="min-w-0 space-y-4 rounded-xl border border-slate-100 bg-white px-3 py-4 sm:px-4">
              <button
                type="button"
                onClick={resetFlow}
                className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900"
              >
                <ArrowLeft size={13} /> Change amount or asset
              </button>
              <div>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Deposit address
                  </p>
                  <span className="rounded-full bg-[#0645F5]/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#0645F5]">
                    {deposit.asset}
                  </span>
                </div>
                {deposit.label ? (
                  <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#0645F5]/20 bg-[#F8FAFC] p-2">
                    <p className="min-w-0 flex-1 break-all px-2 py-1 font-mono text-sm font-semibold text-slate-900">
                      {deposit.label}
                    </p>
                    <button
                      type="button"
                      onClick={() => void copyAddress()}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[10px] font-bold uppercase text-[#0645F5] hover:bg-blue-50"
                    >
                      <Clipboard size={13} /> {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                ) : (
                  <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    There is no active deposit address configured for {deposit.asset}.
                    Contact support before sending funds.
                  </p>
                )}
              </div>
              <p className="flex items-start gap-2 rounded-lg border border-blue-500/15 bg-blue-500/[0.05] p-3 text-[10px] leading-5 text-slate-600">
                <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#0645F5]" />
                Confirm the network and address before transferring. The address
                shown here was returned by the server for this deposit request.
              </p>
              {submitDeposit.error && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
                >
                  {submitDeposit.error.message}
                </p>
              )}
            </div>

            <aside className="flex min-w-0 flex-col gap-3">
              <div className="rounded-2xl border border-[#0645F5]/20 bg-white p-3.5">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#3D70FF]">
                  Transfer amount
                </p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                  {formatUsd(deposit.amountUSD ?? amountUSD)}
                </p>
                <div className="mt-3 h-px bg-slate-100" />
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Network</span>
                  <span className="font-semibold text-slate-800">
                    {deposit.network}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void confirmTransfer()}
                disabled={submitDeposit.isPending || !deposit.label}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0645F5] px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#3D70FF] disabled:opacity-50"
              >
                {submitDeposit.isPending ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 size={14} />
                )}
                {submitDeposit.isPending
                  ? "Submitting…"
                  : "I’ve transferred the funds"}
              </button>
            </aside>
          </div>
        )}

        {deposit && submitted && (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={27} />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Your deposit is being checked
            </h3>
            <p className="mt-2 max-w-sm text-xs leading-5 text-slate-600">
              Your transfer confirmation has been submitted. The deposit is now
              pending review and will appear in your transactions.
            </p>
            <div className="mt-5 grid w-full max-w-md grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-left sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Transfer amount
                </p>
                <p className="mt-1 break-all text-base font-bold leading-6 text-slate-900 sm:text-lg">
                  {formatUsd(deposit.amountUSD ?? amountUSD)}
                </p>
              </div>
              <div className="min-w-0 sm:pl-2">
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Status
                </p>
                <p className="mt-1 whitespace-nowrap text-sm font-semibold capitalize text-amber-700">
                  {deposit.status}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetFlow}
              className="mt-6 h-11 rounded-xl bg-[#0645F5] px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#3D70FF]"
            >
              Make another deposit
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
