"use client";

import { useState } from "react";
import { CalendarDays, Copy, TrendingUp } from "lucide-react";
import { useExpertTraders } from "@/features/expert-traders/hooks";
import {
  useCopyTrades,
  useStartCopyTrade,
  useStopCopyTrade,
} from "@/features/copy-trading/hooks";
import type { CopyTrade } from "@/features/copy-trading/types";
import type { ExpertTrader } from "@/features/expert-traders/types";
import type { Asset } from "@/features/wallets/types";
import { useWallets } from "@/features/wallets/hooks";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
import { cleanDisplayName } from "@/shared/utils/display";

type TraderInput = {
  asset: Asset;
  amount: string;
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  );
}

function formatChange(value: number | null) {
  if (value === null) return "—";
  return `${value > 0 ? "+" : ""}${value}%`;
}

function RiskBadge({ risk }: { risk: ExpertTrader["risk"] }) {
  if (!risk) return null;
  const styles = {
    low: "border-emerald-200 bg-emerald-50 text-emerald-700",
    medium: "border-amber-200 bg-amber-50 text-amber-800",
    high: "border-rose-200 bg-rose-50 text-rose-700",
  };
  return (
    <span
      className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide ${styles[risk]}`}
    >
      Risk {risk}
    </span>
  );
}

function CopyRow({
  copyTrade,
  stopping,
  onStop,
}: {
  copyTrade: CopyTrade;
  stopping: boolean;
  onStop: (id: string) => void;
}) {
  return (
    <article className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
          <Copy size={17} />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {cleanDisplayName(
                copyTrade.targetName || copyTrade.targetSnapshot.name,
              )}
            </h3>
            <span
              className={`rounded-full px-2.5 py-1 text-[9px] font-bold capitalize ${
                copyTrade.status === "active"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {copyTrade.status}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {copyTrade.targetSnapshot.specialization}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-[10px] text-slate-400">
            <CalendarDays size={12} /> Started{" "}
            {new Date(copyTrade.createdAt).toLocaleDateString()}
            {copyTrade.closedAt &&
              ` · Stopped ${new Date(copyTrade.closedAt).toLocaleDateString()}`}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
        <p className="text-sm font-bold tabular-nums text-slate-900">
          {Number.isFinite(Number(copyTrade.amountUSD))
            ? `${currency.format(Number(copyTrade.amountUSD))} USD`
            : "USD amount unavailable"}
        </p>
        <p className="text-[10px] text-slate-500">{copyTrade.asset} allocation</p>
        {copyTrade.status === "active" && (
          <button
            type="button"
            onClick={() => onStop(copyTrade._id)}
            disabled={stopping}
            className="rounded-lg border border-rose-200 px-3 py-1.5 text-[10px] font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
          >
            {stopping ? "Stopping…" : "Stop trade"}
          </button>
        )}
      </div>
    </article>
  );
}

function TraderCard({
  trader,
  input,
  availableUsdBalance,
  walletsPending,
  walletsError,
  submitting,
  onInputChange,
  onCopy,
}: {
  trader: ExpertTrader;
  input: TraderInput;
  availableUsdBalance: number | null;
  walletsPending: boolean;
  walletsError: boolean;
  submitting: boolean;
  onInputChange: (input: TraderInput) => void;
  onCopy: (trader: ExpertTrader, input: TraderInput) => void;
}) {
  const name = cleanDisplayName(trader.name);
  const amountValue = Number(input.amount);
  const amountIsValid =
    /^\d{1,12}(?:\.\d{1,2})?$/.test(input.amount) &&
    Number.isFinite(amountValue) &&
    amountValue > 0;
  const amountExceedsBalance =
    Number.isFinite(amountValue) &&
    availableUsdBalance !== null &&
    amountValue > availableUsdBalance;
  const exceedsBalance =
    amountIsValid &&
    availableUsdBalance !== null &&
    amountExceedsBalance;
  const canSubmitCopy =
    amountIsValid &&
    !walletsPending &&
    !walletsError &&
    availableUsdBalance !== null &&
    !amountExceedsBalance &&
    !submitting;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-sm font-bold text-blue-700">
          {initialsOf(name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-sm font-bold text-slate-950">
              {name}
            </h2>
            <span
              className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                trader.active
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {trader.active ? "Active" : "Inactive"}
            </span>
          </div>
          <p className="mt-1 truncate text-[11px] text-slate-600">
            {trader.specialization}
            {trader.tradeStyle ? ` · ${trader.tradeStyle}` : ""}
          </p>
          <p className="mt-1 text-[10px] capitalize text-slate-500">
            {trader.mode} · Profile since{" "}
            {new Date(trader.createdAt).toLocaleDateString()}
          </p>
        </div>
        <RiskBadge risk={trader.risk} />
      </div>

      <p className="mt-3 line-clamp-2 min-h-8 text-[11px] leading-4 text-slate-600">
        {trader.description}
      </p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50 px-2.5 py-2">
          <p className="text-[9px] font-medium uppercase tracking-wide text-slate-500">
            Change
          </p>
          <p
            className={`mt-1 inline-flex items-center gap-1 text-xs font-bold ${
              trader.percentageChange === null
                ? "text-slate-500"
                : trader.percentageChange >= 0
                  ? "text-emerald-700"
                  : "text-rose-700"
            }`}
            aria-label="Percentage change"
          >
            <TrendingUp size={12} />
            {formatChange(trader.percentageChange)}
          </p>
        </div>
        <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50 px-2.5 py-2">
          <p className="text-[9px] font-medium uppercase tracking-wide text-slate-500">
            Win rate
          </p>
          <p className="mt-1 text-xs font-bold text-slate-900">
            {trader.winRate === null ? "—" : `${trader.winRate}%`}
          </p>
        </div>
        <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50 px-2.5 py-2">
          <p className="text-[9px] font-medium uppercase tracking-wide text-slate-500">
            Copiers
          </p>
          <p className="mt-1 text-xs font-bold text-slate-900">
            {trader.copiers.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="mt-auto pt-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor={`copy-amount-${trader._id}`}
              className="text-[11px] font-semibold text-slate-800"
            >
              Copy amount (USD)
            </label>
            <p className="text-right text-[10px] text-slate-600">
              Available USD{" "}
              {walletsPending
                ? "loading…"
                : availableUsdBalance !== null
                  ? currency.format(availableUsdBalance)
                  : "unavailable"}
            </p>
          </div>
          <div className="flex gap-2">
            <input
              id={`copy-amount-${trader._id}`}
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={input.amount}
              onChange={(event) =>
                onInputChange({ ...input, amount: event.target.value })
              }
              placeholder="100.00"
              aria-invalid={
                exceedsBalance || (input.amount !== "" && !amountIsValid)
              }
              className={`h-11 min-w-0 flex-1 rounded-xl border bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
                exceedsBalance ? "border-rose-500" : "border-slate-300"
              }`}
            />
            <label className="sr-only" htmlFor={`copy-asset-${trader._id}`}>
              Asset
            </label>
            <select
              id={`copy-asset-${trader._id}`}
              value={input.asset}
              onChange={(event) =>
                onInputChange({ ...input, asset: event.target.value as Asset })
              }
              className="h-11 w-[84px] rounded-xl border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="BTC">BTC</option>
              <option value="ETH">ETH</option>
              <option value="USDT">USDT</option>
            </select>
          </div>
          {walletsError ? (
            <p role="alert" className="mt-2 text-[10px] text-rose-700">
              Could not load the shared USD balance.
            </p>
          ) : availableUsdBalance !== null && exceedsBalance ? (
            <p role="status" className="mt-2 text-[10px] text-rose-700">
              Amount exceeds the shared USD balance.
            </p>
          ) : null}
          <button
            type="button"
            disabled={!canSubmitCopy}
            aria-disabled={!canSubmitCopy}
            onClick={() => {
              if (canSubmitCopy) onCopy(trader, input);
            }}
            className={`mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold uppercase tracking-wide transition ${
              canSubmitCopy
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "cursor-not-allowed bg-slate-200 text-slate-500"
            }`}
          >
            <Copy size={14} />
            {submitting
              ? "Copying…"
              : exceedsBalance
                ? "Amount exceeds balance"
                : "Copy"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function CopyTradeScreen() {
  const [tradersPage, setTradersPage] = useState(1);
  const [copiesPage, setCopiesPage] = useState(1);
  const [traderInputs, setTraderInputs] = useState<Record<string, TraderInput>>(
    {},
  );
  const [message, setMessage] = useState("");

  const traders = useExpertTraders(tradersPage);
  const copies = useCopyTrades(copiesPage);
  const wallets = useWallets();
  const startCopy = useStartCopyTrade();
  const stopCopy = useStopCopyTrade();
  const activeTraders = traders.data?.data ?? [];
  const sharedBalanceValue = wallets.data
    ? Number(wallets.data.balance)
    : null;
  const availableUsdBalance =
    sharedBalanceValue !== null && Number.isFinite(sharedBalanceValue)
      ? sharedBalanceValue
      : null;

  async function copy(trader: ExpertTrader, input: TraderInput) {
    setMessage("");
    try {
      const record = await startCopy.mutateAsync({
        targetId: trader._id,
        asset: input.asset,
        amountUSD: input.amount.trim(),
      });
      setMessage(
        `Now copying ${cleanDisplayName(record.targetName)} with ${currency.format(Number(input.amount))} USD.`,
      );
      setTraderInputs((current) => ({
        ...current,
        [trader._id]: { ...input, amount: "" },
      }));
      setCopiesPage(1);
    } catch {
      // Mutation errors are displayed below.
    }
  }

  async function stop(id: string) {
    setMessage("");
    try {
      await stopCopy.mutateAsync(id);
      setMessage("Copy trade stopped.");
    } catch {
      // Mutation errors are displayed below.
    }
  }

  return (
    <main className="mx-auto w-full space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Copy trading</h1>
        <p className="mt-2 text-sm text-slate-600">
          Review trader performance and enter an amount on the trader you want
          to copy.
        </p>
      </header>

      {(traders.error || wallets.error || startCopy.error || stopCopy.error) && (
        <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {traders.error?.message ??
            wallets.error?.message ??
            startCopy.error?.message ??
            stopCopy.error?.message}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          {message}
        </p>
      )}

      {traders.isPending ? (
        <LoadingIndicator label="Loading trader profiles…" />
      ) : (
        <section
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
          aria-label="Expert traders available to copy"
        >
          {activeTraders.map((trader) => {
            const input = traderInputs[trader._id] ?? {
              asset: "BTC" as Asset,
              amount: "",
            };
            return (
              <TraderCard
                key={trader._id}
                trader={trader}
                input={input}
                availableUsdBalance={availableUsdBalance}
                walletsPending={wallets.isPending}
                walletsError={Boolean(wallets.error)}
                submitting={startCopy.isPending}
                onInputChange={(nextInput) =>
                  setTraderInputs((current) => ({
                    ...current,
                    [trader._id]: nextInput,
                  }))
                }
                onCopy={(selectedTrader, selectedInput) =>
                  void copy(selectedTrader, selectedInput)
                }
              />
            );
          })}
          {!activeTraders.length && (
            <p className="col-span-full rounded-xl border border-dashed border-slate-200 p-10 text-center text-sm text-slate-500">
              No active traders are available.
            </p>
          )}
        </section>
      )}

      {traders.data?.pagination && traders.data.pagination.totalPages > 1 && (
        <footer className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">
            Page {traders.data.pagination.page} of{" "}
            {traders.data.pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!traders.data.pagination.hasPreviousPage}
              onClick={() => setTradersPage((page) => page - 1)}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!traders.data.pagination.hasNextPage}
              onClick={() => setTradersPage((page) => page + 1)}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </footer>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
          <h2 className="text-base font-semibold text-slate-900">
            Your copy trades
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {copies.data?.pagination.total ?? 0} copy allocations
          </p>
        </div>
        {copies.isPending ? (
          <div className="p-4">
            <LoadingIndicator label="Loading your copy trades…" />
          </div>
        ) : copies.data?.data.length ? (
          <div className="divide-y divide-slate-100">
            {copies.data.data.map((copyTrade) => (
              <CopyRow
                key={copyTrade._id}
                copyTrade={copyTrade}
                stopping={
                  stopCopy.isPending && stopCopy.variables === copyTrade._id
                }
                onStop={(id) => void stop(id)}
              />
            ))}
          </div>
        ) : (
          <p className="px-4 py-9 text-center text-xs text-slate-500">
            You aren’t copying any traders yet.
          </p>
        )}
        {copies.error && (
          <p role="alert" className="m-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            {copies.error.message}
          </p>
        )}
        {copies.data?.pagination && copies.data.pagination.totalPages > 1 && (
          <footer className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
            <p className="text-xs text-slate-500">
              Page {copies.data.pagination.page} of{" "}
              {copies.data.pagination.totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!copies.data.pagination.hasPreviousPage}
                onClick={() => setCopiesPage((page) => page - 1)}
                className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!copies.data.pagination.hasNextPage}
                onClick={() => setCopiesPage((page) => page + 1)}
                className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </footer>
        )}
      </section>
      <p className="text-xs text-slate-500">
        Copy positions are simulated and do not place real trades.
      </p>
    </main>
  );
}
