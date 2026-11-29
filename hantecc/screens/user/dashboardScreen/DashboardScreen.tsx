"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpFromLine,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  CircleDollarSign,
  Clock3,
  Wallet,
} from "lucide-react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useUserDashboard } from "@/features/dashboard/hooks";
import { useAuthStore } from "@/features/auth/store";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
import { cleanDisplayName } from "@/shared/utils/display";

const CHART_COLORS = ["#2563EB", "#8B5CF6", "#06B6D4", "#F59E0B", "#10B981"];
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export default function DashboardScreen() {
  const shouldReduceMotion = useReducedMotion();
  const dashboard = useUserDashboard();
  const user = useAuthStore((state) => state.user);
  if (dashboard.isPending)
    return <LoadingIndicator label="Loading your dashboard…" className="p-4" />;
  if (dashboard.error)
    return (
      <p
        role="alert"
        className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700"
      >
        {dashboard.error.message}
      </p>
    );
  const data = dashboard.data;
  if (!data) return null;

  const totalAvailableUsd = data.wallets.reduce(
    (total, wallet) => total + (Number(wallet.availableUsdDemo) || 0),
    0,
  );
  const chartData = data.wallets
    .map((wallet) => ({
      asset: wallet.asset,
      value: Number(wallet.availableUsdDemo) || 0,
    }))
    .filter((wallet) => wallet.value > 0);
  const stats = [
    {
      label: "Available balance",
      value: currency.format(totalAvailableUsd),
      note: "Total in USD",
      icon: CircleDollarSign,
      color: "bg-blue-100 text-blue-700",
      card: "from-blue-50 to-white border-blue-100",
    },
    {
      label: "Active investments",
      value: data.activeInvestments,
      note: `${data.closedInvestments} closed`,
      icon: BriefcaseBusiness,
      color: "bg-violet-100 text-violet-700",
      card: "from-violet-50 to-white border-violet-100",
    },
    {
      label: "Pending deposits",
      value: data.pendingDeposits,
      note: "Awaiting review",
      icon: ArrowDownLeft,
      color: "bg-emerald-100 text-emerald-700",
      card: "from-emerald-50 to-white border-emerald-100",
    },
    {
      label: "Pending withdrawals",
      value: data.pendingWithdrawals,
      note: "In progress",
      icon: Clock3,
      color: "bg-amber-100 text-amber-700",
      card: "from-amber-50 to-white border-amber-100",
    },
  ];

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" }}
      className="mx-auto w-full max-w-7xl space-y-6 pb-8"
    >
      <header className="relative isolate overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-[#030B1F] via-[#082B85] to-[#0645F5] p-6 text-white shadow-[0_24px_60px_rgba(6,69,245,0.18)] backdrop-blur-xl sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-28 -z-10 h-72 w-72 rounded-full bg-cyan-300/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-[-100px] right-1/3 -z-10 h-56 w-64 rounded-full bg-indigo-400/15 blur-3xl"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-white/[0.04] via-transparent to-slate-950/30" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-100 shadow-inner backdrop-blur-md">
              Your portfolio at a glance
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome back{user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-50/90">
              Track your wallet balances, investments, and recent account activity.
            </p>
          </div>
          <div className="flex w-fit max-w-full flex-wrap gap-2 rounded-2xl border border-white/25 bg-white/10 p-2 shadow-lg shadow-blue-950/10 backdrop-blur-xl">
            <Link
              href="/user/deposit"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border-2 border-cyan-300 bg-white px-4 text-xs font-bold text-[#0645F5] shadow-sm transition hover:border-cyan-500 hover:bg-cyan-50"
            >
              <ArrowDownToLine className="h-4 w-4" /> Deposit
            </Link>
            <Link
              href="/user/withdraw"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border-2 border-violet-300 bg-white px-4 text-xs font-bold text-[#0645F5] shadow-sm transition hover:border-violet-500 hover:bg-violet-50"
            >
              <ArrowUpFromLine className="h-4 w-4" /> Withdraw
            </Link>
            <Link
              href="/user/invest"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border-2 border-blue-200 bg-white px-4 text-xs font-bold text-[#0645F5] shadow-sm transition hover:border-blue-500 hover:bg-blue-50"
            >
              <ChartNoAxesCombined className="h-4 w-4" /> Invest
            </Link>
          </div>
        </div>
        <div className="relative mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-[11px] text-blue-50/80 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
          Live account · USD values at current market rates", or delete the pill
        </div>
      </header>

      <section
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Account summary"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article
              key={stat.label}
              className={`rounded-2xl border bg-gradient-to-br p-4 shadow-sm ${stat.card}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">{stat.note}</p>
                </div>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            </article>
          );
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">
                Wallet overview
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-950">
                Available balance by asset
              </h2>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {data.wallets.length} assets
            </span>
          </div>
          {chartData.length ? (
            <div className="mt-3 grid items-center gap-2 md:grid-cols-[1fr_0.9fr]">
              <div className="relative h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="asset"
                      innerRadius={72}
                      outerRadius={104}
                      paddingAngle={4}
                      cornerRadius={6}
                      stroke="none"
                    >
                      {chartData.map((entry, index) => (
                        <Cell
                          key={entry.asset}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => currency.format(Number(value))}
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #e2e8f0",
                        boxShadow: "0 8px 24px rgba(15, 23, 42, .08)",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    Total available
                  </span>
                  <span className="mt-1 text-xl font-bold text-slate-950">
                    {currency.format(totalAvailableUsd)}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                {chartData.map((entry, index) => (
                  <div
                    key={entry.asset}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            CHART_COLORS[index % CHART_COLORS.length],
                        }}
                      />
                      <span className="text-xs font-semibold text-slate-700">
                        {entry.asset}
                      </span>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-slate-900">
                      {currency.format(entry.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-5 grid min-h-56 place-items-center rounded-2xl bg-gradient-to-br from-blue-50 to-violet-50 p-6 text-center">
              <div>
                <Wallet className="mx-auto h-8 w-8 text-blue-400" />
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  Your wallet chart will appear here
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Available balances are currently zero.
                </p>
              </div>
            </div>
          )}
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-violet-700">
                Your wallets
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-950">
                Asset balances
              </h2>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.wallets.map((wallet, index) => (
              <div
                key={wallet.asset}
                className="rounded-xl border border-slate-100 p-3.5 transition hover:border-blue-100 hover:bg-blue-50/40"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold text-white"
                      style={{
                        backgroundColor:
                          CHART_COLORS[index % CHART_COLORS.length],
                      }}
                    >
                      {wallet.asset.slice(0, 1)}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {wallet.asset}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        Available balance
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold tabular-nums text-slate-900">
                      {wallet.available} {wallet.asset}
                    </p>
                    <p className="mt-0.5 text-[10px] tabular-nums text-slate-500">
                      {currency.format(Number(wallet.availableUsdDemo) || 0)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-2.5 text-[10px]">
                  <p className="text-slate-500">
                    Reserved <span className="ml-1 font-medium text-slate-700">{wallet.reserved}</span>
                  </p>
                  <p className="text-right text-slate-500">
                    Invested <span className="ml-1 font-medium text-slate-700">{wallet.invested}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">
              Ledger
            </p>
            <h2 className="mt-1 text-base font-bold text-slate-950">
              Recent activity
            </h2>
          </div>
          <Link
            href="/user/transactions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
          >
            All activity <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {data.recentTransactions.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                <tr>
                  {["Date", "Activity", "Asset", "Amount", "Status"].map(
                    (label) => (
                      <th key={label} className="px-5 py-3 font-semibold">
                        {label}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentTransactions.map((transaction) => (
                  <tr
                    key={transaction._id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                      {new Date(transaction.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 font-medium capitalize text-slate-800">
                      {cleanDisplayName(transaction.kind)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {transaction.asset}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold tabular-nums text-slate-900">
                      {transaction.amount} {transaction.asset}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold capitalize text-emerald-700">
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-12 text-center text-sm text-slate-500">
            No account activity yet. Your deposits and investments will appear here.
          </p>
        )}
      </section>
    </motion.main>
  );
}
