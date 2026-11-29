"use client";

import { useState } from "react";
import {
  CalendarDays,
  ChartNoAxesCombined,
  Info,
  Sparkles,
} from "lucide-react";
import { useInvestmentPlans } from "@/features/investment-plans/hooks";
import { useCreateInvestment, useInvestments } from "@/features/investments/hooks";
import type { InvestmentPlan } from "@/features/investment-plans/types";
import type { Asset } from "@/features/wallets/types";
import { useWallets } from "@/features/wallets/hooks";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
import { cleanDisplayName } from "@/shared/utils/display";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export default function InvestScreen() {
  const [page, setPage] = useState(1);
  const [investmentPage, setInvestmentPage] = useState(1);
  const plans = useInvestmentPlans(page);
  const investments = useInvestments({ page: investmentPage });
  const createInvestment = useCreateInvestment();
  const wallets = useWallets();
  const [asset, setAsset] = useState<Asset>("BTC");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const selectedWallet = wallets.data?.find((wallet) => wallet.asset === asset);
  const enteredAmount = Number(amount);
  const availableAssetAmount = Number(selectedWallet?.available);
  const amountExceedsBalance =
    amount.trim() !== "" &&
    Boolean(selectedWallet) &&
    Number.isFinite(enteredAmount) &&
    Number.isFinite(availableAssetAmount) &&
    enteredAmount > availableAssetAmount;
  const insufficientFunds =
    createInvestment.error?.message
      .toLowerCase()
      .includes("insufficient available funds") ?? false;
  const investmentError = insufficientFunds
    ? selectedWallet
      ? `Insufficient ${asset} funds. This investment uses only your ${asset} wallet, which has ${selectedWallet.available} ${asset} available (about ${currency.format(Number(selectedWallet.availableUsdDemo) || 0)}). Reduce the amount or choose another asset.`
      : `Insufficient ${asset} funds. This investment uses only your selected ${asset} wallet balance. Check that balance or choose another asset.`
    : createInvestment.error
      ? cleanDisplayName(createInvestment.error.message)
      : "";

  const invest = async (plan: InvestmentPlan) => {
    setMessage("");
    try {
      const result = await createInvestment.mutateAsync({
        targetId: plan._id,
        asset,
        amount,
      });
      setMessage(`Investment opened in ${cleanDisplayName(result.targetName)}.`);
      setAmount("");
    } catch {
      // Mutation error is shown below.
    }
  };

  return (
    <main className="mx-auto w-full space-y-6">
      <header className="rounded-3xl border border-slate-200 bg-gradient-to-br from-blue-50 via-white to-white px-6 py-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-blue-700">
          <Sparkles size={12} /> Investment plans
        </span>
        <h1 className="mt-4 text-3xl font-semibold text-slate-900">
          Choose an allocation plan
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
          Review plan terms and open a simulated investment using an available
          wallet asset.
        </p>
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-blue-600">
              Your portfolio
            </p>
            <h2 className="mt-1 text-base font-semibold text-slate-900">
              My investments
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {investments.data?.pagination.total ?? 0} total investments
            </p>
          </div>
        </div>

        {investments.isPending ? (
          <div className="p-4">
            <LoadingIndicator label="Loading your investments…" />
          </div>
        ) : investments.error ? (
          <p role="alert" className="m-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            {investments.error.message}
          </p>
        ) : investments.data?.data.length ? (
          <div className="divide-y divide-slate-100">
            {investments.data.data.map((investment) => (
              <article
                key={investment._id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-slate-900">
                      {cleanDisplayName(investment.targetName)}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[9px] font-bold capitalize ${
                        investment.status === "active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {investment.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Opened {new Date(investment.createdAt).toLocaleDateString()} · {investment.targetSnapshot.durationDays} days
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[10px] text-slate-400">
                    <CalendarDays size={12} /> Matures {new Date(investment.maturityDate).toLocaleDateString()}
                    {investment.closedAt && ` · Closed ${new Date(investment.closedAt).toLocaleDateString()}`}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-bold tabular-nums text-slate-900">
                  {investment.amount} {investment.asset}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="px-4 py-9 text-center">
            <p className="text-sm font-semibold text-slate-800">No investments yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Investments you open from the plans below will appear here.
            </p>
          </div>
        )}

        {investments.data?.pagination && investments.data.pagination.totalPages > 1 && (
          <footer className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
            <p className="text-xs text-slate-500">
              Page {investments.data.pagination.page} of {investments.data.pagination.totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!investments.data.pagination.hasPreviousPage}
                onClick={() => setInvestmentPage((current) => current - 1)}
                className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!investments.data.pagination.hasNextPage}
                onClick={() => setInvestmentPage((current) => current + 1)}
                className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </footer>
        )}
      </section>

      <section className="relative flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 pb-6">
        <label className="text-xs font-medium text-slate-700">
          Wallet asset
          <select
            value={asset}
            onChange={(event) => setAsset(event.target.value as Asset)}
            className="mt-1 block h-10 rounded-lg border border-slate-200 bg-white px-3"
          >
            <option>BTC</option>
            <option>ETH</option>
            <option>USDT</option>
          </select>
        </label>
        <label className="min-w-48 flex-1 text-xs font-medium text-slate-700">
          Amount in {asset}
          <input
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            type="number"
            min="0.00000001"
            step="any"
            aria-invalid={amountExceedsBalance}
            className={`mt-1 block h-10 w-full rounded-lg border px-3 transition-shadow focus:outline-none focus:ring-2 ${
              amountExceedsBalance
                ? "animate-pulse border-rose-500 shadow-[0_0_14px_rgba(239,68,68,0.65)] focus:ring-rose-200 motion-reduce:animate-none"
                : "border-slate-200 focus:border-blue-400 focus:ring-blue-100"
            }`}
            placeholder="0.001"
          />
        </label>
        <p
          role="status"
          className={`absolute bottom-0 left-4 z-10 max-w-[90%] translate-y-1/2 break-words rounded bg-white px-3 py-0.5 text-left text-[11px] font-bold leading-5 ${
            amountExceedsBalance
              ? "text-rose-700 motion-safe:animate-pulse"
              : "text-slate-700"
          }`}
        >
          {wallets.isPending
            ? `Loading ${asset} balance…`
            : wallets.error
              ? `Could not load your ${asset} balance.`
              : selectedWallet
                ? `Available: ${selectedWallet.available} ${asset} (about ${currency.format(Number(selectedWallet.availableUsdDemo) || 0)}).`
                : `No ${asset} wallet balance found.`}
        </p>
      </section>
      <p className="mx-auto flex max-w-3xl items-start justify-center gap-2 text-center text-[11px] text-slate-500">
        <Info size={13} className="mt-0.5 shrink-0" />
        <span>
          Investments use only the selected asset’s wallet balance, not your
          combined total balance. Enter the amount in {asset}; plan limits are
          displayed in USD.
        </span>
      </p>
      {message && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          {message}
        </p>
      )}
      {investmentError && (
        <p
          role="alert"
          className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
        >
          {investmentError}
        </p>
      )}
      {plans.error && (
        <p
          role="alert"
          className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
        >
          {plans.error.message}
        </p>
      )}
      {plans.isPending ? (
        <LoadingIndicator label="Loading investment plans…" />
      ) : null}
      <section
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
        aria-label="Available investment plans"
      >
        {(plans.data?.data ?? []).map((plan) => (
          <article
            key={plan._id}
            className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-white via-white to-blue-50/60 p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-950/5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full bg-blue-100/70 blur-3xl transition group-hover:bg-blue-200/70"
            />
            <div className="relative flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md shadow-blue-600/20">
                <ChartNoAxesCombined size={18} />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="truncate text-sm font-bold tracking-tight text-slate-950">
                    {cleanDisplayName(plan.name)}
                  </h2>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                      plan.active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {plan.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="mt-1 text-[11px] font-medium text-slate-500">
                  {plan.market} allocation
                </p>
              </div>
            </div>

            <div className="relative mt-3 flex-1 rounded-lg border border-slate-100 bg-white/75 p-3">
              <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
                About
              </p>
              <p className="line-clamp-3 text-xs leading-5 text-slate-600">
                {plan.description || "No plan description provided."}
              </p>
            </div>

            <dl className="relative mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-slate-100 bg-white/75 p-2.5">
                <dt className="text-[10px] text-slate-500">Duration</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {plan.durationDays} days
                </dd>
              </div>
              <div className="rounded-lg border border-slate-100 bg-white/75 p-2.5">
                <dt className="text-[10px] text-slate-500">USD range</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  ${(plan.minUsdCents / 100).toFixed(2)}–$
                  {(plan.maxUsdCents / 100).toFixed(2)}
                </dd>
              </div>
            </dl>

            <div className="relative mt-3 flex flex-wrap gap-1.5">
              {plan.assets.map((planAsset) => (
                <span
                  key={planAsset}
                  className="rounded-lg border border-blue-100 bg-blue-50/80 px-2 py-1 text-[10px] font-semibold text-blue-800"
                >
                  {planAsset}
                </span>
              ))}
            </div>

            <div className="relative mt-3 border-t border-slate-200/80 pt-3">
              <button
                type="button"
                disabled={
                  !amount ||
                  enteredAmount <= 0 ||
                  !wallets.isSuccess ||
                  !selectedWallet ||
                  !Number.isFinite(availableAssetAmount) ||
                  amountExceedsBalance ||
                  createInvestment.isPending
                }
                onClick={() => void invest(plan)}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 text-[11px] font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {createInvestment.isPending
                  ? "Opening…"
                  : `Invest ${amount || ""} ${asset}`}
              </button>
            </div>
          </article>
        ))}
      </section>
      {plans.data?.pagination && (
        <footer className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">
            Page {plans.data.pagination.page} of{" "}
            {plans.data.pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              disabled={!plans.data.pagination.hasPreviousPage}
              onClick={() => setPage((current) => current - 1)}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={!plans.data.pagination.hasNextPage}
              onClick={() => setPage((current) => current + 1)}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </footer>
      )}
      {!plans.isPending && !plans.error && !plans.data?.data.length && (
        <p className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-sm text-slate-500">
          There are no active investment plans.
        </p>
      )}
    </main>
  );
}
