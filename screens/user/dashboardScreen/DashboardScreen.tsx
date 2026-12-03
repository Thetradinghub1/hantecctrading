
"use client";

import Link from "next/link";
import {
  Activity,
  ArrowDownLeft,
  ArrowDownRight,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  ArrowUpRight,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Clock3,
  Minus,
  Scale,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMarketTickers } from "@/features/market/hooks";
import type { MarketTicker } from "@/features/market/types";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
import { cleanDisplayName } from "@/shared/utils/display";
import TradingDeskSection from "./TradingDeskSection";
import { useAllDashboardData } from "@/features/dashboard/hooks";
import { useWallets } from "@/features/wallets/hooks";
import { useDeposits } from "@/features/deposits/hooks";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function toNumber(value?: string | number | null) {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && !value.trim()) return null;

  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function formatUsd(
  value?: string | number | null,
  fallback = "Unavailable"
) {
  const n = toNumber(value);
  return n === null ? fallback : currency.format(n);
}

const STATUS_STYLES: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-700",
  completed: "bg-emerald-50 text-emerald-700",
  open: "bg-emerald-50 text-emerald-700",
  active: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  processing: "bg-amber-50 text-amber-700",
  rejected: "bg-rose-50 text-rose-700",
  failed: "bg-rose-50 text-rose-700",
  cancelled: "bg-slate-100 text-slate-600",
  closed: "bg-slate-100 text-slate-600",
};

/* -------------------------------------------------------------------------- */
/* Portfolio cards                                                            */
/* -------------------------------------------------------------------------- */

function MetricCard({
  icon: Icon,
  iconClass,
  title,
  subtitle,
  badge,
  children,
  footer,
}: {
  icon: LucideIcon;
  iconClass: string;
  title: string;
  subtitle: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              {title}
            </h3>
            <p className="text-[11px] text-slate-500">{subtitle}</p>
          </div>
        </div>

        {badge}
      </div>

      <div className="mt-3">{children}</div>

      {footer ? <div className="mt-auto pt-3">{footer}</div> : null}
    </article>
  );
}

/**
 * Big dollar amount.
 * Positive display is optional so equity and invested amounts
 * retain their actual signs.
 */
function BigAmount({
  value,
  className,
  forcePositive = false,
}: {
  value: number;
  className?: string;
  forcePositive?: boolean;
}) {
  const displayValue = forcePositive ? Math.abs(value) : value;
  const [whole, cents] = Math.abs(displayValue).toFixed(2).split(".");

  return (
    <p className={`tabular-nums ${className ?? "text-slate-950"}`}>
      <span className="text-sm font-medium opacity-60">
        {forcePositive ? "+$" : displayValue < 0 ? "-$" : "$"}
      </span>{" "}
      <span className="text-2xl font-bold tracking-tight">
        {Number(whole).toLocaleString("en-US")}
      </span>
      <span className="text-sm font-semibold opacity-60">.{cents}</span>
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/* Portfolio panels                                                           */
/* -------------------------------------------------------------------------- */

function PortfolioPanels({
  freeMargin,
  invested,
  pnl,
  openPositions,
  accountEquity,
  reserved,
}: {
  reserved: number | null;
  freeMargin: number | null;
  invested: number | null;
  pnl: number | null;
  openPositions: number | null;
  accountEquity: number | null;
}) {
  const free = freeMargin ?? 0;
  const inv = invested ?? 0;
  const pl = pnl ?? 0;

  // Equity comes from the API.
  // If unavailable, calculate it from the available account values.
  const equity = accountEquity ?? free + inv + (reserved ?? 0);

  const pct = inv > 0 ? (pl / inv) * 100 : 0;

  // Free margin and invested capital distribution.
  const funds = Math.max(0, free) + Math.max(0, inv);

  const freeShare =
    funds > 0 ? (Math.max(0, free) / funds) * 100 : 0;

  const investedShare =
    funds > 0 ? (Math.max(0, inv) / funds) * 100 : 0;

  // Floating profit is intentionally always displayed as positive and green.
  const pnlTone = "text-emerald-600";
  const pnlIconBox = "bg-emerald-100 text-emerald-700";

  return (
    <section
      aria-label="Portfolio overview"
      className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-3"
    >
      {/* Total invested */}

      <MetricCard
        icon={Wallet}
        iconClass="bg-violet-100 text-violet-700"
        title="Total invested"
        subtitle="Capital in open positions"
        footer={
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Share of funds invested
              </span>

              <span className="font-semibold tabular-nums text-slate-700">
                {investedShare.toFixed(1)}%
              </span>
            </div>

            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-violet-500"
                style={{ width: `${investedShare}%` }}
              />
            </div>
          </div>
        }
      >
        <BigAmount value={inv} />
      </MetricCard>

      {/* Equity */}

      <MetricCard
        icon={Scale}
        iconClass="bg-blue-100 text-blue-700"
        title="Equity"
        subtitle="Total account value"
        badge={
          <span className="rounded-full border border-slate-200 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
            NET
          </span>
        }
        footer={
          <div className="space-y-2.5 border-t border-slate-100 pt-2.5">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Free margin</span>

                <span className="font-semibold tabular-nums text-amber-600">
                  {formatUsd(freeMargin)}
                </span>
              </div>

              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${freeShare}%`,
                    backgroundColor: "#f59e0b",
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Invested</span>

                <span className="font-semibold tabular-nums text-blue-600">
                  {formatUsd(invested)}
                </span>
              </div>

              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: `${investedShare}%` }}
                />
              </div>
            </div>
          </div>
        }
      >
        <BigAmount value={equity} />
      </MetricCard>

      {/* Floating profit */}

      <MetricCard
        icon={Activity}
        iconClass={pnlIconBox}
        title="Floating profit"
        subtitle="Live unrealised gain/loss"
        badge={
          <span className="flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            LIVE
          </span>
        }
        footer={
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-slate-50 px-3 py-1.5">
              <p className="text-[10px] uppercase tracking-wide text-slate-500">
                % change
              </p>

              <p
                className={`mt-0.5 text-sm font-bold tabular-nums ${pnlTone}`}
              >
                +{Math.abs(pct).toFixed(2)}%
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 px-3 py-1.5">
              <p className="text-[10px] uppercase tracking-wide text-slate-500">
                Open positions
              </p>

              <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-950">
                {openPositions ?? "—"}
              </p>
            </div>
          </div>
        }
      >
        <div className={`flex items-center gap-2 ${pnlTone}`}>
          <BigAmount
            value={pl}
            className={pnlTone}
            forcePositive
          />

          <TrendingUp
            className="h-5 w-5"
            aria-hidden="true"
          />
        </div>
      </MetricCard>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Market snapshot                                                            */
/* -------------------------------------------------------------------------- */

function MarketStrip() {
  const { data, isPending, error } = useMarketTickers();

  return (
    <section aria-label="Market snapshot">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">
          Market snapshot
        </h2>

        <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Updates every 30 seconds
        </span>
      </div>

      {isPending ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-[96px] animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : error ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-xs text-rose-700"
        >
          Market rates could not be loaded. They will retry automatically.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {(data as MarketTicker[]).slice(0, 4).map((ticker) => (
            <TickerCard key={ticker.id} ticker={ticker} />
          ))}
        </div>
      )}
    </section>
  );
}

function TickerCard({ ticker }: { ticker: MarketTicker }) {
  const change = toNumber(ticker.variance24h);

  const Icon =
    change === null || change === 0
      ? Minus
      : change > 0
        ? ArrowUpRight
        : ArrowDownRight;

  const tone =
    change === null || change === 0
      ? "text-slate-500"
      : change > 0
        ? "text-emerald-600"
        : "text-rose-600";

  return (
    <article className="rounded-xl border border-slate-200 bg-white px-3.5 py-5 shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-mono text-xs font-bold text-slate-900">
          {ticker.symbol}
        </p>

        <p className="truncate text-[11px] text-slate-500">
          {ticker.name}
        </p>
      </div>

      <div className="mt-2 flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
        <p className="text-lg font-bold tabular-nums text-slate-950">
          {formatUsd(ticker.rate, "—")}
        </p>

        <p
          className={`flex items-center gap-1 text-xs font-semibold tabular-nums ${tone}`}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />

          {change === null
            ? "—"
            : `${change > 0 ? "+" : ""}${change.toFixed(2)}%`}

          <span className="sr-only"> over 24 hours</span>
        </p>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Recent activity helpers                                                    */
/* -------------------------------------------------------------------------- */

// Users only see deposits and withdrawals.
// Internal ledger activities remain hidden.
const isUserVisibleKind = (kind: unknown) => {
  const k = String(kind ?? "").toLowerCase().replace(/[\s_-]/g, "");

  return (
    k === "deposit" ||
    k === "withdrawal" ||
    k === "demodeposit" ||
    k === "demowithdrawal"
  );
};

/* -------------------------------------------------------------------------- */
/* Dashboard screen                                                           */
/* -------------------------------------------------------------------------- */

export default function DashboardScreen() {
  const dashboard = useAllDashboardData();
  const wallets = useWallets();

  const pendingDepositsQuery = useDeposits({
    status: "pending",
    page: 1,
  });

  if (dashboard.isPending) {
    return (
      <LoadingIndicator
        label="Loading your dashboard…"
        className="p-4"
      />
    );
  }

  if (dashboard.error) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700"
      >
        {dashboard.error.message}
      </p>
    );
  }

  const data = dashboard.data;

  if (!data) return null;

  const account = data.account ?? {};
  const userData = data.user ?? {};
  const pending = data.pending ?? {};

  const investments = Array.isArray(data.activeInvestments)
    ? data.activeInvestments
    : [];

  const closedInvestments = Array.isArray(data.closedInvestments)
    ? data.closedInvestments
    : [];

  // Only deposits and withdrawals are shown to the user.
  const recentRows = Array.isArray(data.recentActivity)
    ? data.recentActivity
        .filter((row: any) =>
          isUserVisibleKind(row.type ?? row.kind)
        )
        .slice(0, 5)
    : [];

  /* Account calculations */

  const totalBalance = toNumber(wallets.data?.balance);

  const investedAmount = toNumber(
    account.totalInvested ??
      data.investmentSummary?.totalInvested
  );

  const floatingProfit = toNumber(
    account.totalFloatingProfit ??
      data.investmentSummary?.totalFloatingProfit
  );

  // Values come from the backend.
  const freeMargin = toNumber(account.freeMargin) ?? totalBalance;

  const accountEquity = toNumber(account.equity);

  const reservedAmount = toNumber(account.reservedBalance);

  const openPositions = toNumber(
    account.activePositionCount ?? investments.length
  );

  /* Pending deposits */

  const pendingDepositRows = pendingDepositsQuery.data?.data ?? [];

  const pendingDepositAmount = pendingDepositRows.reduce(
    (sum, deposit) =>
      sum + (toNumber(deposit.amountUSD) ?? 0),
    0
  );

  const pendingWithdrawalAmount =
    toNumber(pending.withdrawals?.amountUSD) ?? 0;

  const pendingDepositCount =
    pendingDepositsQuery.data?.pagination.total ??
    pendingDepositRows.length;

  const pendingWithdrawalCount =
    pending.withdrawals?.count ?? 0;

  /* User information */

  const firstName = String(
    userData.name ?? userData.fullName ?? ""
  )
    .trim()
    .split(" ")[0] || undefined;

  /* Dashboard statistics */

  const stats = [
    {
      label: "Active investments",
      value: formatUsd(investedAmount),
      note: `${openPositions ?? investments.length} open positions · ${closedInvestments.length} closed`,
      icon: BriefcaseBusiness,
      color: "bg-violet-100 text-violet-700",
    },
    {
      label: "Pending deposits",
      value: pendingDepositsQuery.isPending
        ? "Loading…"
        : formatUsd(pendingDepositAmount),
      note: `${pendingDepositCount} awaiting review`,
      icon: ArrowDownLeft,
      color: "bg-emerald-100 text-emerald-700",
    },
    {
      label: "Pending withdrawals",
      value: formatUsd(pendingWithdrawalAmount),
      note: `${pendingWithdrawalCount} in progress`,
      icon: Clock3,
      color: "bg-amber-100 text-amber-700",
    },
  ];

  /* Quick actions */

  const actions = [
    {
      href: "/user/deposit",
      label: "Deposit",
      icon: ArrowDownToLine,
    },
    {
      href: "/user/withdraw",
      label: "Withdraw",
      icon: ArrowUpFromLine,
    },
    {
      href: "/user/invest",
      label: "Invest",
      icon: ChartNoAxesCombined,
    },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 pb-8">

      {/* Welcome section */}

      <header className="rounded-3xl bg-gradient-to-br from-[#030B1F] via-[#082B85] to-[#0645F5] p-6 text-white shadow-[0_24px_60px_rgba(6,69,245,0.18)] sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-sm font-medium text-blue-100">
              Welcome back{firstName ? `, ${firstName}` : ""}
            </h1>

            <p className="mt-3 text-xs text-blue-100/80">
              Available balance
            </p>

            <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
              {formatUsd(totalBalance, "Balance unavailable")}
            </p>

            <p className="mt-2 text-xs text-blue-100/70">
              One USD balance shared across all assets.
            </p>
          </div>

          <nav
            aria-label="Account actions"
            className="grid w-full grid-cols-1 gap-1.5 rounded-2xl border border-white/25 bg-white/10 p-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md sm:w-auto sm:grid-cols-3"
          >
            {actions.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-white/15 px-3.5 text-xs font-semibold text-white transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Icon
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Portfolio overview */}

      <PortfolioPanels
        freeMargin={freeMargin}
        invested={investedAmount}
        pnl={floatingProfit}
        openPositions={openPositions}
        accountEquity={accountEquity}
        reserved={reservedAmount}
      />

      {/* Market snapshot */}

      <MarketStrip />

      {/* Account summary */}

      <section
        className="grid gap-3 sm:grid-cols-3"
        aria-label="Account summary"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.label}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  {stat.label}
                </p>

                <p className="mt-1.5 truncate text-xl font-bold tracking-tight tabular-nums text-slate-950">
                  {stat.value}
                </p>

                <p className="mt-0.5 text-[11px] text-slate-500">
                  {stat.note}
                </p>
              </div>

              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon
                  className="h-5 w-5"
                  aria-hidden="true"
                />
              </span>
            </article>
          );
        })}
      </section>

      {/* Trading desk */}

      <TradingDeskSection />

      {/* Recent activity */}

      <section
        aria-label="Recent activity"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <h2 className="text-base font-bold text-slate-950">
            Recent activity
          </h2>

          <Link
            href="/user/transactions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
          >
            View all
            <ArrowRight
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        {recentRows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {[
                    "Date",
                    "Activity",
                    "Asset",
                    "Amount (USD)",
                    "Status",
                  ].map((label) => (
                    <th
                      key={label}
                      className="px-5 py-3 font-semibold"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recentRows.map((tx: any, index: number) => {
                  const status = String(
                    tx.status ?? ""
                  ).toLowerCase();

                  const date = new Date(tx.createdAt);

                  const txId = String(
                    tx.id ?? tx._id ?? index
                  );

                  const txType =
                    tx.type ??
                    tx.kind ??
                    tx.activity ??
                    "transaction";

                  const txAsset =
                    tx.asset ??
                    tx.cryptoType ??
                    tx.symbol ??
                    "—";

                  const txAmount =
                    tx.amountUSD ??
                    tx.amount ??
                    tx.amountUsd;

                  return (
                    <tr
                      key={txId}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                        {Number.isNaN(date.getTime())
                          ? "—"
                          : date.toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                      </td>

                      <td className="px-5 py-3.5 font-medium capitalize text-slate-800">
                        {cleanDisplayName(String(txType))}
                      </td>

                      <td className="px-5 py-3.5 text-slate-600">
                        {txAsset}
                      </td>

                      <td className="whitespace-nowrap px-5 py-3.5 font-bold tabular-nums text-slate-900">
                        {formatUsd(txAmount)}
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                            STATUS_STYLES[status] ??
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-slate-600">
              No activity yet.
            </p>

            <Link
              href="/user/deposit"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
            >
              Make your first deposit
              <ArrowRight
                className="h-3.5 w-3.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
