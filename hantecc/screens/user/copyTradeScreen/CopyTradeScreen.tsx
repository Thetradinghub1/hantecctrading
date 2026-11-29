"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays, Copy } from "lucide-react";
import { useExpertTraders } from "@/features/expert-traders/hooks";
import {
  useCopyTrades,
  useStartCopyTrade,
  useStopCopyTrade,
} from "@/features/copy-trading/hooks";
import type { Asset } from "@/features/wallets/types";
import { useWallets } from "@/features/wallets/hooks";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
import { cleanDisplayName } from "@/shared/utils/display";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export default function CopyTradeScreen() {
  const [page, setPage] = useState(1);
  const [copiesPage, setCopiesPage] = useState(1);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [targetId, setTargetId] = useState("");
  const traders = useExpertTraders(page);
  const copies = useCopyTrades(copiesPage);
  const startCopy = useStartCopyTrade();
  const stopCopy = useStopCopyTrade();
  const wallets = useWallets();
  const [amount, setAmount] = useState("");
  const [asset, setAsset] = useState<Asset>("BTC");
  const [message, setMessage] = useState("");
  const selectedWallet = wallets.data?.find((wallet) => wallet.asset === asset);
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
      setMessage(`Copy allocation started for ${cleanDisplayName(record.targetName)}.`);
      setAmount("");
      setTargetId("");
      setShowCreateForm(false);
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
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-blue-600">
            Simulation
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            Copy trading
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Create and manage copy trades here. Browse and follow trader profiles in Expert Traders.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((current) => !current)}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          {showCreateForm ? "Cancel" : "Create trade"}
        </button>
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-blue-600">
            Your portfolio
          </p>
          <h2 className="mt-1 text-base font-semibold text-slate-900">
            Your copy trades
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {copies.data?.pagination.total ?? 0} copy allocations
          </p>
        </div>
        {copies.isPending ? (
          <div className="p-4"><LoadingIndicator label="Loading your copy trades…" /></div>
        ) : copies.error ? (
          <p role="alert" className="m-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            {copies.error.message}
          </p>
        ) : copies.data?.data.length ? (
          <div className="divide-y divide-slate-100">
            {copies.data.data.map((copyTrade) => (
              <article
                key={copyTrade._id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                    <Copy size={17} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-slate-900">
                        {cleanDisplayName(copyTrade.targetName || copyTrade.targetSnapshot.name)}
                      </h3>
                      <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold capitalize ${copyTrade.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                        {copyTrade.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {copyTrade.targetSnapshot.specialization}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[10px] text-slate-400">
                      <CalendarDays size={12} /> Started {new Date(copyTrade.createdAt).toLocaleDateString()}
                      {copyTrade.closedAt && ` · Stopped ${new Date(copyTrade.closedAt).toLocaleDateString()}`}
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
                      onClick={() => void stop(copyTrade._id)}
                      disabled={stopCopy.isPending && stopCopy.variables === copyTrade._id}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-[10px] font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-wait disabled:opacity-50"
                    >
                      {stopCopy.isPending && stopCopy.variables === copyTrade._id
                        ? "Stopping…"
                        : "Stop trade"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="px-4 py-9 text-center">
            <p className="text-sm font-semibold text-slate-800">You aren’t copying any traders yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Use Create trade to start an allocation with an expert trader.
            </p>
          </div>
        )}
        {copies.data?.pagination && copies.data.pagination.totalPages > 1 && (
          <footer className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
            <p className="text-xs text-slate-500">Page {copies.data.pagination.page} of {copies.data.pagination.totalPages}</p>
            <div className="flex gap-2">
              <button type="button" disabled={!copies.data.pagination.hasPreviousPage} onClick={() => setCopiesPage((current) => current - 1)} className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40">Previous</button>
              <button type="button" disabled={!copies.data.pagination.hasNextPage} onClick={() => setCopiesPage((current) => current + 1)} className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40">Next</button>
            </div>
          </footer>
        )}
      </section>

      {showCreateForm && (
        <form
          onSubmit={copy}
          className="space-y-4 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Create a copy trade
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Select an active expert, then choose the asset and allocation amount.
            </p>
          </div>
          <label className="block text-xs font-medium text-slate-700">
            Expert trader
            <select
              value={targetId}
              onChange={(event) => setTargetId(event.target.value)}
              required
              disabled={traders.isPending || !!traders.error}
              className="mt-1 block h-10 w-full rounded-lg border border-slate-200 bg-white px-3 disabled:bg-slate-50"
            >
              <option value="">
                {traders.isPending
                  ? "Loading experts…"
                  : traders.data?.data.some((trader) => trader.active)
                    ? "Select an active expert"
                    : "No active experts on this page"}
              </option>
              {(traders.data?.data ?? [])
                .filter((trader) => trader.active)
                .map((trader) => (
                  <option key={trader._id} value={trader._id}>
                    {cleanDisplayName(trader.name)} · {trader.specialization}
                  </option>
                ))}
            </select>
          </label>
          {traders.data?.pagination && traders.data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Expert page {traders.data.pagination.page} of{" "}
                {traders.data.pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!traders.data.pagination.hasPreviousPage}
                  onClick={() => {
                    setTargetId("");
                    setPage((current) => current - 1);
                  }}
                  className="h-8 rounded-lg border border-slate-200 px-3 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={!traders.data.pagination.hasNextPage}
                  onClick={() => {
                    setTargetId("");
                    setPage((current) => current + 1);
                  }}
                  className="h-8 rounded-lg border border-slate-200 px-3 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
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
                aria-invalid={amountExceedsBalance || (amount !== "" && !amountIsValid)}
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
                  ? `Available: ${selectedWallet.available} ${asset} (about ${currency.format(Number(selectedWallet.availableUsdDemo) || 0)}).`
                  : `No ${asset} wallet balance found.`}
          </p>
          {traders.error && (
            <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
              {traders.error.message}
            </p>
          )}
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
            {startCopy.isPending ? "Creating trade…" : "Create trade"}
          </button>
        </form>
      )}
      {message && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          {message}
        </p>
      )}
      {stopCopy.error && (
        <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {stopCopy.error.message}
        </p>
      )}
      <p className="text-xs text-slate-500">
        Amounts are entered in native asset units. Copy trades are simulated and
        do not place real trades.
      </p>
    </main>
  );
}
