
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChartNoAxesCombined,
  CircleHelp,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { useMarketTickers } from "@/features/market/hooks";
import type { MarketTicker } from "@/features/market/types";
import { useInvestments } from "@/features/investments/hooks";
import type { Investment } from "@/features/investments/types";
import { useDeposits } from "@/features/deposits/hooks";
import type { Deposit } from "@/features/deposits/types";
import { useWithdrawals } from "@/features/withdrawals/hooks";
import type { Withdrawal } from "@/features/withdrawals/types";

type DeskTab = "active" | "closed" | "rates" | "transfers";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const quoteFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 10,
});

function formatQuote(value?: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? quoteFormat.format(value)
    : "—";
}

function formatUsdTarget(value?: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? usd.format(value)
    : "—";
}

function parseAmount(value?: string | number | null) {
  if (value === undefined || value === null) return null;
  if (typeof value === "string" && !value.trim()) return null;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatAmount(value?: string | number | null) {
  const amount = parseAmount(value);
  return amount === null ? "—" : `${usd.format(amount)} USD`;
}

/**
 * Always displays investment profit as positive and green.
 * This only changes presentation, not the actual API value.
 */
function formatPositiveProfit(value?: string | number | null) {
  const amount = parseAmount(value);

  return amount === null
    ? "—"
    : `+${usd.format(Math.abs(amount))}`;
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

/* -------------------------------------------------------------------------- */
/* Loading and empty states                                                   */
/* -------------------------------------------------------------------------- */

function QueryMessage({
  loading,
  error,
  empty,
}: {
  loading: boolean;
  error?: string;
  empty: string;
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-14 text-xs text-slate-500">
        <LoaderCircle size={15} className="animate-spin text-blue-600" />
        Loading trading data…
      </div>
    );
  }

  if (error) {
    return (
      <p
        role="alert"
        className="px-4 py-10 text-center text-xs text-rose-700"
      >
        {error}
      </p>
    );
  }

  return (
    <p className="px-4 py-14 text-center text-xs text-slate-500">
      {empty}
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/* Investment positions table                                                */
/* -------------------------------------------------------------------------- */

function PositionTable({
  positions,
  loading,
  error,
  empty,
}: {
  positions?: Investment[];
  loading: boolean;
  error?: string;
  empty: string;
}) {
  if (loading || error || !positions?.length) {
    return (
      <QueryMessage
        loading={loading}
        error={error}
        empty={empty}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table
        aria-label="Investment positions"
        className="w-full min-w-[1100px] text-left text-xs"
      >
        <thead className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-500">
          <tr>
            {[
              "Investment",
              "Direction",
              "Plan",
              "Amount (USD)",
              "Entry price",
              "Current price",
              "Net profit",
              "Maturity target",
              "ROI",
              "Started",
              "Ends",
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
          {positions.map((position) => {
            const tradeType =
              position.tradeType ??
              position.side ??
              position.targetSnapshot?.side ??
              "—";

            const market =
              position.ticker ??
              position.benchmark ??
              position.marketSymbol ??
              position.targetSnapshot?.ticker ??
              "—";

            const planName =
              position.planName ??
              position.targetName ??
              position.targetSnapshot?.name ??
              "Investment";

            const roi =
              position.roi ??
              position.expectedYield ??
              position.targetSnapshot?.roiPercent ??
              0;

            return (
              <tr
                key={position.id}
                className="bg-white transition-colors hover:bg-slate-50"
              >
                <td className="px-4 py-3">
                  <p className="font-bold text-slate-900">
                    {market}
                  </p>
                </td>

                <td className="whitespace-nowrap px-4 py-3">
                  <span
                    className={`inline-flex rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      tradeType === "SELL"
                        ? "border-rose-200 bg-rose-50 text-rose-700"
                        : tradeType === "BUY"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-slate-50 text-slate-500"
                    }`}
                  >
                    {tradeType}
                  </span>
                </td>

                <td className="px-4 py-3 text-slate-600">
                  <p className="font-semibold text-slate-800">
                    {planName}
                  </p>
                </td>

                <td className="whitespace-nowrap px-4 py-3 font-semibold tabular-nums text-slate-900">
                  {formatAmount(position.amount)}
                </td>

                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-700">
                  {formatQuote(
                    position.entryPrice ?? position.initialPrice
                  )}
                </td>

                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-700">
                  {formatQuote(position.currentMarketPrice)}
                </td>

                {/* Net profit always positive and green */}
                <td className="whitespace-nowrap px-4 py-3 font-bold tabular-nums text-emerald-700">
                  {formatPositiveProfit(position.netProfit)}
                </td>

                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-700">
                  {formatUsdTarget(position.maturityTarget)}
                </td>

                {/* ROI display */}
                <td className="whitespace-nowrap px-4 py-3 font-semibold tabular-nums text-emerald-700">
                  +{Math.abs(Number(roi) || 0)}%
                </td>

                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {formatDate(position.startDate)}
                </td>

                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {formatDate(position.endDate)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Market rates table                                                         */
/* -------------------------------------------------------------------------- */

function RatesTable({
  tickers,
  loading,
  error,
}: {
  tickers?: MarketTicker[];
  loading: boolean;
  error?: string;
}) {
  if (loading || error || !tickers?.length) {
    return (
      <QueryMessage
        loading={loading}
        error={error}
        empty="No market rates are available."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-xs">
        <thead className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-500">
          <tr>
            {["Asset", "Symbol", "USD rate", "24h change", "Updated"].map(
              (label) => (
                <th
                  key={label}
                  className="px-4 py-3 font-semibold"
                >
                  {label}
                </th>
              )
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {tickers.map((ticker) => {
            const change = Number(ticker.variance24h);

            const validChange =
              ticker.variance24h.trim() !== "" &&
              Number.isFinite(change);

            const changeColor = !validChange
              ? "text-slate-500"
              : change > 0
                ? "text-emerald-700"
                : change < 0
                  ? "text-rose-700"
                  : "text-slate-600";

            return (
              <tr key={ticker.id}>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  {ticker.name}
                </td>

                <td className="px-4 py-3 font-mono text-slate-500">
                  {ticker.symbol}
                </td>

                <td className="px-4 py-3 font-bold tabular-nums text-blue-700">
                  {formatAmount(ticker.rate)}
                </td>

                <td
                  className={`px-4 py-3 font-semibold tabular-nums ${changeColor}`}
                >
                  {validChange ? `${ticker.variance24h}%` : "—"}
                </td>

                <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                  {formatDate(ticker.updatedAt)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="px-4 py-3 text-[9px] text-slate-500">
        Rates are indicative and refresh every 30 seconds.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Transfers                                                                  */
/* -------------------------------------------------------------------------- */

function transferStatusClass(status: string) {
  switch (status.toLowerCase()) {
    case "pending":
      return "bg-amber-50 text-amber-700";

    case "approved":
    case "completed":
    case "success":
    case "successful":
      return "bg-emerald-50 text-emerald-700";

    case "rejected":
    case "failed":
      return "bg-rose-50 text-rose-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

type TransferEntry = {
  id: string;
  kind: "Deposit" | "Withdrawal";
  asset: string;
  amountUSD?: string;
  createdAt: string;
  status: Deposit["status"] | Withdrawal["status"];
};

function TransferTable({
  transfers,
  loading,
  error,
}: {
  transfers?: TransferEntry[];
  loading: boolean;
  error?: string;
}) {
  if (loading || error || !transfers?.length) {
    return (
      <QueryMessage
        loading={loading}
        error={error}
        empty="No deposits or withdrawals yet."
      />
    );
  }

  return (
    <div className="divide-y divide-slate-100">
      {transfers.map((transfer) => (
        <div
          key={transfer.id}
          className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5"
        >
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold capitalize text-slate-900">
              {transfer.kind}
            </p>

            <p className="mt-1 text-[9px] text-slate-500">
              {transfer.asset} · {formatDate(transfer.createdAt)}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-xs font-bold tabular-nums text-slate-900">
              {formatAmount(transfer.amountUSD)}
            </p>

            <p
              className={`mt-1 inline-flex rounded-full px-2 py-1 text-[9px] font-semibold capitalize ${transferStatusClass(transfer.status)}`}
            >
              {transfer.status}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Trading desk                                                               */
/* -------------------------------------------------------------------------- */

export default function TradingDeskSection() {
  const [activeTab, setActiveTab] = useState<DeskTab>("active");

  /* API queries */

  const activePositions = useInvestments({
    page: 1,
    status: "active",
  });

  const closedPositions = useInvestments({
    page: 1,
    status: "closed",
  });

  const marketTickers = useMarketTickers();

  const deposits = useDeposits({ page: 1 });

  const withdrawals = useWithdrawals({ page: 1 });

  /* Investment data */

  const currentPositions = activePositions.data?.data ?? [];

  /* Transfers */

  const transfers: TransferEntry[] = [
    ...(deposits.data?.data ?? []).map((deposit) => ({
      id: deposit._id,
      kind: "Deposit" as const,
      asset: deposit.asset,
      amountUSD: deposit.amountUSD,
      createdAt: deposit.createdAt,
      status: deposit.status,
    })),

    ...(withdrawals.data?.data ?? []).map((withdrawal) => ({
      id: withdrawal._id,
      kind: "Withdrawal" as const,
      asset: withdrawal.asset,
      amountUSD: withdrawal.amountUSD,
      createdAt: withdrawal.createdAt,
      status: withdrawal.status,
    })),
  ].sort(
    (left, right) =>
      new Date(right.createdAt).getTime() -
      new Date(left.createdAt).getTime()
  );

  const transferError =
    deposits.error?.message ?? withdrawals.error?.message;

  const transferLoading =
    deposits.isPending || withdrawals.isPending;

  const activeError = activePositions.error?.message;
  const activeLoading = activePositions.isPending;

  /* Tabs */

  const tabs: {
    id: DeskTab;
    label: string;
    count: number | undefined;
  }[] = [
    {
      id: "active",
      label: "Active investments",
      count: activePositions.data?.pagination.total,
    },
    {
      id: "closed",
      label: "Closed investments",
      count: closedPositions.data?.pagination.total,
    },
    {
      id: "rates",
      label: "Market rates",
      count: marketTickers.data?.length,
    },
    {
      id: "transfers",
      label: "Transfers log",
      count:
        (deposits.data?.pagination.total ?? 0) +
        (withdrawals.data?.pagination.total ?? 0),
    },
  ];

  return (
    <section aria-label="Trading desk" className="space-y-4">

      {/* Trading desk header */}

      <div className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-4 text-slate-900 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-100 text-blue-700">
            <ShieldCheck size={18} />
          </span>

          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-blue-700">
              Account mode
            </p>

            <h2 className="mt-1 text-sm font-bold text-slate-950">
              Trading desk
            </h2>

            <p className="mt-1 text-[10px] text-slate-600">
              Positions and performance are shown in USD.
            </p>
          </div>
        </div>

        <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-3">
          <Link
            href="/user/deposit"
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border-2 border-blue-600 bg-blue-50 px-3 text-[10px] font-bold text-blue-700 transition hover:bg-blue-100"
          >
            <ArrowDownToLine size={13} />
            Deposit
          </Link>

          <Link
            href="/user/withdraw"
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border-2 border-violet-500 bg-violet-50 px-3 text-[10px] font-bold text-violet-700 transition hover:bg-violet-100"
          >
            <ArrowUpFromLine size={13} />
            Withdraw
          </Link>

          <Link
            href="/user/invest"
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border-2 border-emerald-500 bg-emerald-50 px-3 text-[10px] font-bold text-emerald-700 transition hover:bg-emerald-100"
          >
            <ChartNoAxesCombined size={13} />
            Invest
          </Link>
        </div>
      </div>

      {/* Main trading desk */}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(290px,0.8fr)]">

        {/* Tables and tabs */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm">

          <div
            role="tablist"
            aria-label="Trading desk data"
            className="flex overflow-x-auto border-b border-slate-100"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                id={`trading-desk-tab-${tab.id}`}
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls="trading-desk-panel"
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-xs font-bold uppercase tracking-wide transition sm:px-5 ${
                  activeTab === tab.id
                    ? "border-blue-600 text-blue-700"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                {tab.label}

                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    activeTab === tab.id
                      ? "bg-blue-50 text-blue-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {tab.count ?? "—"}
                </span>
              </button>
            ))}
          </div>

          <div
            id="trading-desk-panel"
            role="tabpanel"
            aria-labelledby={`trading-desk-tab-${activeTab}`}
            className="min-h-[340px]"
          >
            {activeTab === "active" && (
              <PositionTable
                positions={currentPositions}
                loading={activeLoading}
                error={activeError}
                empty="No active investments. Approved investments will appear here."
              />
            )}

            {activeTab === "closed" && (
              <PositionTable
                positions={closedPositions.data?.data}
                loading={closedPositions.isPending}
                error={closedPositions.error?.message}
                empty="No closed investments yet."
              />
            )}

            {activeTab === "rates" && (
              <RatesTable
                tickers={marketTickers.data}
                loading={marketTickers.isPending}
                error={marketTickers.error?.message}
              />
            )}

            {activeTab === "transfers" && (
              <TransferTable
                transfers={transfers}
                loading={transferLoading}
                error={transferError}
              />
            )}
          </div>
        </section>

        {/* Right sidebar */}

        <aside className="space-y-4">

          {/* Active investment outlook */}

          <section className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <ChartNoAxesCombined
                size={14}
                className="text-blue-700"
              />

              <h2 className="text-[10px] font-bold uppercase tracking-[0.12em] text-blue-700">
                Active investment outlook
              </h2>
            </div>

            {activeLoading ? (
              <QueryMessage
                loading
                empty=""
              />
            ) : activeError ? (
              <p
                role="alert"
                className="py-4 text-[10px] text-rose-700"
              >
                {activeError}
              </p>
            ) : currentPositions.length === 0 ? (
              <p className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-[10px] leading-5 text-slate-600">
                Investment outlooks will appear after an investment is opened.
              </p>
            ) : (
              <div className="space-y-2">
                {currentPositions.slice(0, 3).map((position) => (
                  <article
                    key={position.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-bold text-slate-900">
                        {position.planName}
                      </p>

                      <p className="mt-1 text-[9px] text-slate-500">
                        {position.benchmark} · {position.marketSymbol}
                      </p>

                      <p className="mt-1 text-[9px] tabular-nums text-slate-600">
                        {formatQuote(position.currentMarketPrice)}

                        <span className="text-slate-400">
                          {" "}· entry{" "}
                          {formatQuote(
                            position.entryPrice ?? position.initialPrice
                          )}
                        </span>
                      </p>
                    </div>

                    <p className="shrink-0 text-xs font-bold tabular-nums text-emerald-700">
                      +{Math.abs(Number(position.roi) || 0)}% ROI
                    </p>
                  </article>
                ))}

                <p className="pt-1 text-[9px] leading-4 text-slate-500">
                  Quotes are sourced from Twelve Data and refreshed by the API.
                  Projected yield is not guaranteed or paid.
                </p>
              </div>
            )}
          </section>

          {/* Trading instructions */}

          <section className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <CircleHelp
                size={14}
                className="text-blue-700"
              />

              <h2 className="text-[10px] font-bold uppercase tracking-[0.12em] text-blue-700">
                Trading desk instructions
              </h2>
            </div>

            <ul className="space-y-3 text-[10px] leading-5 text-slate-600">
              <li>
                Deposits are reviewed before approved funds are credited to
                your shared USD balance.
              </li>

              <li>
                Investments open immediately and debit the USD amount from
                your balance.
              </li>

              <li>
                Withdrawals reserve funds while pending; rejected requests
                release the reservation.
              </li>

              <li>
                Prices are Twelve Data quotes returned by the API; they do
                not execute trades. Expected yield is only a projection and
                is not paid.
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </section>
  );
}
