"use client";

import { useState } from "react";
import {
  ChartNoAxesCombined,
  Sparkles,
} from "lucide-react";
import { useInvestmentPlans } from "@/features/investment-plans/hooks";
import {  useCreateInvestment, useInvestments } from "@/features/investments/hooks";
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

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function InvestScreen() {
  const [page, setPage] = useState(1);
  const [investmentPage, setInvestmentPage] = useState(1);
  const plans = useInvestmentPlans(page);
  const investments = useInvestments({ page: investmentPage });
  const createInvestment = useCreateInvestment();
  const wallets = useWallets();
  const [planInputs, setPlanInputs] = useState<
    Record<string, { asset: Asset; amount: string }>
  >({});
  const [message, setMessage] = useState("");
  const availableBalanceUsd = Number(wallets.data?.balance);
  const insufficientFunds =
    createInvestment.error?.message
      .toLowerCase()
      .includes("insufficient available funds") ?? false;
  const investmentError = insufficientFunds
    ? Number.isFinite(availableBalanceUsd)
      ? `Insufficient USD funds. Your shared available balance is ${currency.format(availableBalanceUsd)}. Reduce the amount.`
      : "Insufficient USD funds in your shared balance."
    : createInvestment.error
      ? cleanDisplayName(createInvestment.error.message)
      : "";

  const invest = async (
    plan: InvestmentPlan,
    asset: Asset,
    amount: string,
  ) => {
    setMessage("");
    try {
      const result = await createInvestment.mutateAsync({
        targetId: plan._id,
        asset,
        amountUSD: amount,
      });
      setMessage(`Investment opened in ${cleanDisplayName(result.targetName)}.`);
      setPlanInputs((current) => ({
        ...current,
        [plan._id]: { asset, amount: "" },
      }));
    } catch {
      // Mutation error is shown below.
    }
  };

  const updatePlanAsset = (planId: string, asset: Asset) => {
    setPlanInputs((current) => ({
      ...current,
      [planId]: {
        asset,
        amount: current[planId]?.amount ?? "",
      },
    }));
  };

  const updatePlanAmount = (planId: string, amount: string) => {
    setPlanInputs((current) => ({
      ...current,
      [planId]: {
        asset: current[planId]?.asset ?? "BTC",
        amount,
      },
    }));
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
          Select an allocation asset and enter the investment amount in USD.
        </p>
      </header>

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
        {(plans.data?.data ?? []).map((plan) => {
          const input = planInputs[plan._id] ?? {
            asset: "BTC" as Asset,
            amount: "",
          };
          const enteredAmount = Number(input.amount);
          const amountIsValid =
            /^\d{1,12}(?:\.\d{1,2})?$/.test(input.amount.trim()) &&
            Number.isFinite(enteredAmount) &&
            enteredAmount > 0;
          const minimumUsd = plan.minUsdCents / 100;
          const maximumUsd = plan.maxUsdCents / 100;
          const amountExceedsBalance =
            input.amount.trim() !== "" &&
            Number.isFinite(enteredAmount) &&
            Number.isFinite(availableBalanceUsd) &&
            enteredAmount > availableBalanceUsd;
          const isSubmittingThisPlan =
            createInvestment.isPending &&
            createInvestment.variables?.targetId === plan._id;

          return (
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
                <dt className="text-[10px] text-slate-500">
                  Plan range (USD)
                </dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  <span>
                    {currency.format(minimumUsd)}–{currency.format(maximumUsd)}
                  </span>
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

            <div className="relative mt-3 grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-2 border-t border-slate-200/80 pt-3">
              <label className="text-[10px] font-semibold text-slate-600">
                Asset
                <select
                  value={input.asset}
                  aria-label={`Allocation asset: ${input.asset}`}
                  onChange={(event) =>
                    updatePlanAsset(plan._id, event.target.value as Asset)
                  }
                  className="mt-1 block h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs"
                >
                  <option value="BTC">BTC</option>
                  <option value="ETH">ETH</option>
                  <option value="USDT">USDT</option>
                </select>
              </label>
              <label className="min-w-0 text-[10px] font-semibold text-slate-600">
                Investment amount (USD)
                <input
                  value={input.amount}
                  onChange={(event) =>
                    updatePlanAmount(plan._id, event.target.value)
                  }
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  aria-invalid={
                    (input.amount !== "" && !amountIsValid) ||
                    amountExceedsBalance
                  }
                  className={`mt-1 block h-9 w-full rounded-lg border px-3 text-xs transition-shadow focus:outline-none focus:ring-2 ${
                    amountExceedsBalance
                      ? "animate-pulse border-rose-500 shadow-[0_0_14px_rgba(239,68,68,0.65)] focus:ring-rose-200 motion-reduce:animate-none"
                      : "border-slate-200 focus:border-blue-400 focus:ring-blue-100"
                  }`}
                  placeholder="100.00"
                />
                <span className="mt-1 block text-[9px] font-normal text-slate-500">
                  Available shared balance:{" "}
                  {wallets.isPending
                    ? "Loading…"
                    : wallets.error
                      ? "Unavailable"
                      : Number.isFinite(availableBalanceUsd)
                        ? currency.format(availableBalanceUsd)
                        : "Unavailable"}
                </span>
              </label>
            </div>
            <p
              role="status"
              className={`relative mt-2 text-left text-[10px] font-bold ${
                amountExceedsBalance
                  ? "text-rose-700 motion-safe:animate-pulse"
                  : "text-slate-600"
              }`}
            >
              {input.amount !== "" && !amountIsValid
                ? "Enter a USD amount with up to two decimal places."
                : amountExceedsBalance
                  ? "Amount exceeds your shared USD balance."
                  : "This amount is charged against your shared USD balance."}
            </p>
            <div className="relative mt-3">
              <button
                type="button"
                disabled={
                  !amountIsValid ||
                  !wallets.isSuccess ||
                  !Number.isFinite(availableBalanceUsd) ||
                  amountExceedsBalance ||
                  createInvestment.isPending
                }
                onClick={() => void invest(plan, input.asset, input.amount)}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 text-[11px] font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmittingThisPlan
                  ? "Opening…"
                  : input.amount
                    ? `Invest ${currency.format(enteredAmount)}`
                    : "Invest"}
              </button>
            </div>
          </article>
          );
        })}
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
              {(investments.data?.pagination.total ?? 0).toLocaleString("en-US")}{" "}
              total investments
            </p>
          </div>
        </div>

        {investments.isPending ? (
          <div className="p-4">
            <LoadingIndicator label="Loading your investments…" />
          </div>
        ) : investments.error ? (
          <p
            role="alert"
            className="m-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
          >
            {investments.error.message}
          </p>
        ) : investments.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-500">
                <tr>
                  {[
                    "Plan",
                    "Status",
                    "Asset",
                    "Amount (USD)",
                    "Opened",
                    "Matures",
                    "Closed",
                  ].map((label) => (
                    <th
                      key={label}
                      className="whitespace-nowrap px-4 py-3 font-semibold"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {investments.data.data.map((investment) => {
                  const statusClass =
                    investment.status === "open" ||
                    investment.status === "active"
                      ? "bg-emerald-50 text-emerald-700"
                      : investment.status === "pending"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-slate-100 text-slate-600";
                  const openedAt =
                    investment.openedAt ??
                    investment.entryDate ??
                    investment.createdAt;

                  return (
                    <tr
                      key={investment._id}
                      className="text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {cleanDisplayName(investment.targetName)}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-500">
                          {investment.targetSnapshot.durationDays} days
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-bold capitalize ${statusClass}`}
                        >
                          {investment.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">{investment.asset}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-bold tabular-nums text-slate-900">
                        {investment.amountUSD?.trim() &&
                        Number.isFinite(Number(investment.amountUSD))
                          ? `${currency.format(Number(investment.amountUSD))} USD`
                          : "USD amount unavailable"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {formatDate(openedAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {formatDate(investment.maturityDate)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {formatDate(investment.closedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-4 py-9 text-center">
            <p className="text-sm font-semibold text-slate-800">
              No investments yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Investments you open from the plans above will appear here.
            </p>
          </div>
        )}

        {investments.data?.pagination &&
          investments.data.pagination.totalPages > 1 && (
            <footer className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
              <p className="text-xs text-slate-500">
                Page {investments.data.pagination.page} of{" "}
                {investments.data.pagination.totalPages}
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
    </main>
  );
}
