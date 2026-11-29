"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CalendarDays, Copy, UserRound } from "lucide-react";
import { useExpertTraders } from "@/features/expert-traders/hooks";
import {
  useCopyTrades,
  useStartCopyTrade,
  useStopCopyTrade,
} from "@/features/copy-trading/hooks";
import type { CopyTrade } from "@/features/copy-trading/types";
import type { Asset } from "@/features/wallets/types";
import { useWallets } from "@/features/wallets/hooks";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
import { cleanDisplayName } from "@/shared/utils/display";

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
          {copyTrade.amount} {copyTrade.asset}
        </p>
        {copyTrade.status === "active" && (
          <button
            type="button"
            onClick={() => onStop(copyTrade._id)}
            disabled={stopping}
            className="rounded-lg border border-rose-200 px-3 py-1.5 text-[10px] font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-wait disabled:opacity-50"
          >
            {stopping ? "Stopping…" : "Stop trade"}
          </button>
        )}
      </div>
    </article>
  );
}

export default function CopyTradeScreen() {
  const [tradersPage, setTradersPage] = useState(1);
  const [copiesPage, setCopiesPage] = useState(1);
  const [targetId, setTargetId] = useState("");
  const [asset, setAsset] = useState<Asset>("BTC");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  const traders = useExpertTraders(tradersPage);
  const copies = useCopyTrades(copiesPage);
  const wallets = useWallets();
  const startCopy = useStartCopyTrade();
  const stopCopy = useStopCopyTrade();

  const activeTraders = useMemo(
    () => (traders.data?.data ?? []).filter((trader) => trader.active),
    [traders.data],
  );

  // Select the first trader automatically so the form is usable straight away.
  useEffect(() => {
    if (!targetId && activeTraders.length > 0) setTargetId(activeTraders[0]._id);
  }, [activeTraders, targetId]);

  const selectedTrader = activeTraders.find((t) => t._id === targetId);
  const selectedName = selectedTrader
    ? cleanDisplayName(selectedTrader.name)
    : "";

  // Everything the user has copied from the selected trader (current page).
  const tradesWithTrader = useMemo(
    () => (copies.data?.data ?? []).filter((c) => c.targetId === targetId),
    [copies.data, targetId],
  );

  const selectedWallet = wallets.data?.find((w) => w.asset === asset);
  const enteredAmount = Number(amount);
  const availableAssetAmount = Number(selectedWallet?.available);
  const amountIsValid =
    /^\d{1,12}(?:\.\d{1,18})?$/.test(amount) &&
    Number.isFinite(enteredAmount) &&
    enteredAmount > 0;
  const amountExceedsBalance =
    amount.trim() !== "" &&
    Boolean(selectedWallet) &&
    Number.isFinite(enteredAmount) &&
    Number.isFinite(availableAssetAmount) &&
    enteredAmount > availableAssetAmount;

  async function copy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    try {
      const record = await startCopy.mutateAsync({
        targetId,
        asset,
        amount: amount.trim(),
      });
      setMessage(
        `Now copying ${cleanDisplayName(record.targetName)} with ${record.amount} ${record.asset}.`,
      );
      setAmount("");
      setCopiesPage(1);
    } catch {
      // Mutation errors are shown below.
    }
  }

  async function stop(id: string) {
    setMessage("");
    try {
      await stopCopy.mutateAsync(id);
      setMessage("Copy trade stopped.");
    } catch {
      // Mutation errors are shown below.
    }
  }

  return (
    <main className="mx-auto w-full space-y-6">
      <header>
        <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-blue-600">
          Simulation
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Copy trading
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Pick a trader, enter an amount to copy, and see your trades with them
          on the same page.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        {/* Trader picker */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Expert traders
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {traders.data?.pagination.total ?? 0} active profiles
            </p>
          </div>
          {traders.isPending ? (
            <div className="p-4">
              <LoadingIndicator label="Loading traders…" />
            </div>
          ) : traders.error ? (
            <p role="alert" className="m-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
              {traders.error.message}
            </p>
          ) : activeTraders.length === 0 ? (
            <p className="px-4 py-9 text-center text-xs text-slate-500">
              No active traders on this page.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activeTraders.map((trader) => {
                const name = cleanDisplayName(trader.name);
                const selected = trader._id === targetId;
                return (
                  <li key={trader._id}>
                    <button
                      type="button"
                      onClick={() => {
                        setTargetId(trader._id);
                        setMessage("");
                      }}
                      aria-pressed={selected}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                        selected ? "bg-blue-50" : "hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-xs font-bold text-white">
                        {initialsOf(name) || <UserRound size={18} />}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-slate-900">
                          {name}
                        </span>
                        <span className="block truncate text-xs text-slate-500">
                          {trader.specialization}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {traders.data?.pagination && traders.data.pagination.totalPages > 1 && (
            <footer className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
              <p className="text-xs text-slate-500">
                Page {traders.data.pagination.page} of{" "}
                {traders.data.pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!traders.data.pagination.hasPreviousPage}
                  onClick={() => {
                    setTargetId("");
                    setTradersPage((p) => p - 1);
                  }}
                  className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={!traders.data.pagination.hasNextPage}
                  onClick={() => {
                    setTargetId("");
                    setTradersPage((p) => p + 1);
                  }}
                  className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </footer>
          )}
        </section>

        {/* Selected trader: copy form + your trades */}
        <div className="min-w-0 space-y-6">
          {selectedTrader ? (
            <>
              <form
                onSubmit={copy}
                className="space-y-4 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5"
              >
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-blue-600">
                    Copy this trader
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    {selectedName}
                  </h2>
                  <p className="text-xs font-medium text-slate-500">
                    {selectedTrader.specialization}
                  </p>
                  {selectedTrader.description && (
                    <p className="mt-2 text-sm text-slate-600">
                      {selectedTrader.description}
                    </p>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-[minmax(120px,0.5fr)_minmax(0,1fr)]">
                  <label className="text-xs font-medium text-slate-700">
                    Asset
                    <select
                      value={asset}
                      onChange={(event) => setAsset(event.target.value as Asset)}
                      className="mt-1 block h-10 w-full rounded-lg border border-slate-200 bg-white px-3"
                    >
                      <option>BTC</option>
                      <option>ETH</option>
                      <option>USDT</option>
                    </select>
                  </label>
                  <label className="text-xs font-medium text-slate-700">
                    Amount in {asset}
                    <input
                      type="text"
                      inputMode="decimal"
                      maxLength={31}
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      placeholder="0.001"
                      required
                      aria-invalid={
                        amountExceedsBalance || (amount !== "" && !amountIsValid)
                      }
                      className={`mt-1 block h-10 w-full rounded-lg border px-3 transition-shadow focus:outline-none focus:ring-2 ${
                        amountExceedsBalance
                          ? "animate-pulse border-rose-500 shadow-[0_0_14px_rgba(239,68,68,0.65)] focus:ring-rose-200 motion-reduce:animate-none"
                          : "border-slate-200 focus:border-blue-400 focus:ring-blue-100"
                      }`}
                    />
                  </label>
                </div>

                <p
                  role="status"
                  className={`text-[11px] font-bold ${
                    amountExceedsBalance
                      ? "text-rose-700 motion-safe:animate-pulse"
                      : "text-slate-600"
                  }`}
                >
                  {wallets.isPending
                    ? `Loading ${asset} balance…`
                    : wallets.error
                      ? `Could not load your ${asset} balance.`
                      : selectedWallet
                        ? `Available: ${selectedWallet.available} ${asset} (about ${currency.format(Number(selectedWallet.availableUsdDemo) || 0)}).${
                            amountExceedsBalance
                              ? " That amount is more than you have available."
                              : Number(selectedWallet.available) === 0
                                ? " Your balance is empty. Deposit first."
                                : ""
                          }`
                        : `No ${asset} wallet balance found.`}
                </p>

                {startCopy.error && (
                  <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                    {startCopy.error.message}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={
                    !targetId ||
                    !amountIsValid ||
                    !wallets.isSuccess ||
                    !selectedWallet ||
                    !Number.isFinite(availableAssetAmount) ||
                    amountExceedsBalance ||
                    startCopy.isPending
                  }
                  className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {startCopy.isPending ? "Copying…" : `Copy ${selectedName}`}
                </button>
              </form>

              {message && (
                <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                  {message}
                </p>
              )}
              {stopCopy.error && (
                <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                  {stopCopy.error.message}
                </p>
              )}

              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
                  <h2 className="text-base font-semibold text-slate-900">
                    Your trades with {selectedName}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {tradesWithTrader.length} on this page of your copy history
                  </p>
                </div>
                {copies.isPending ? (
                  <div className="p-4">
                    <LoadingIndicator label="Loading your copy trades…" />
                  </div>
                ) : copies.error ? (
                  <p role="alert" className="m-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                    {copies.error.message}
                  </p>
                ) : tradesWithTrader.length ? (
                  <div className="divide-y divide-slate-100">
                    {tradesWithTrader.map((c) => (
                      <CopyRow
                        key={c._id}
                        copyTrade={c}
                        stopping={stopCopy.isPending && stopCopy.variables === c._id}
                        onStop={(id) => void stop(id)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="px-4 py-9 text-center text-xs text-slate-500">
                    You haven’t copied {selectedName} yet.
                  </p>
                )}
              </section>
            </>
          ) : (
            !traders.isPending && (
              <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-14 text-center text-sm text-slate-500">
                Select a trader to start copying.
              </p>
            )
          )}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
              <h2 className="text-base font-semibold text-slate-900">
                All your copy trades
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {copies.data?.pagination.total ?? 0} copy allocations
              </p>
            </div>
            {copies.data?.data.length ? (
              <div className="divide-y divide-slate-100">
                {copies.data.data.map((c) => (
                  <CopyRow
                    key={c._id}
                    copyTrade={c}
                    stopping={stopCopy.isPending && stopCopy.variables === c._id}
                    onStop={(id) => void stop(id)}
                  />
                ))}
              </div>
            ) : (
              !copies.isPending && (
                <p className="px-4 py-9 text-center text-xs text-slate-500">
                  You aren’t copying any traders yet.
                </p>
              )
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
                    onClick={() => setCopiesPage((p) => p - 1)}
                    className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={!copies.data.pagination.hasNextPage}
                    onClick={() => setCopiesPage((p) => p + 1)}
                    className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </footer>
            )}
          </section>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Amounts are entered in native asset units. Copy trades are simulated and
        do not place real trades.
      </p>
    </main>
  );
}