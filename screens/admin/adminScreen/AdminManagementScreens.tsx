"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Clock3,
  Copy,
  FileText,
  UsersRound,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAdminDashboard } from "@/features/dashboard/hooks";
import { useAdminDeposits } from "@/features/deposits/hooks";
import { useAdminWithdrawals } from "@/features/withdrawals/hooks";
import { useAdminTransactions } from "@/features/transactions/hooks";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
import { cleanDisplayName } from "@/shared/utils/display";

const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const usdFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const metrics = [
  {
    key: "users",
    label: "Users",
    href: "/admin/users",
    icon: UsersRound,
    color: "text-blue-700 bg-blue-50 border-blue-100",
    gradient: "from-blue-50/80",
  },
  {
    key: "deposits",
    label: "Deposits",
    href: "/admin/deposits",
    icon: ArrowDownToLine,
    color: "text-emerald-700 bg-emerald-50 border-emerald-100",
    gradient: "from-emerald-50/80",
  },
  {
    key: "withdrawals",
    label: "Withdrawals",
    href: "/admin/withdrawals",
    icon: ArrowUpFromLine,
    color: "text-amber-700 bg-amber-50 border-amber-100",
    gradient: "from-amber-50/80",
  },
  {
    key: "plans",
    label: "Investment plans",
    href: "/admin/investment-plans",
    icon: BriefcaseBusiness,
    color: "text-violet-700 bg-violet-50 border-violet-100",
    gradient: "from-violet-50/80",
  },
  {
    key: "investments",
    label: "Investments",
    href: "/admin/investments",
    icon: ChartNoAxesCombined,
    color: "text-cyan-700 bg-cyan-50 border-cyan-100",
    gradient: "from-cyan-50/80",
  },
  {
    key: "traders",
    label: "Expert traders",
    href: "/admin/experts",
    icon: UsersRound,
    color: "text-fuchsia-700 bg-fuchsia-50 border-fuchsia-100",
    gradient: "from-fuchsia-50/80",
  },
  {
    key: "copies",
    label: "Copy trades",
    href: "/admin/copy-trading",
    icon: Copy,
    color: "text-indigo-700 bg-indigo-50 border-indigo-100",
    gradient: "from-indigo-50/80",
  },
  {
    key: "transactions",
    label: "Transactions",
    href: "/admin/transactions",
    icon: FileText,
    color: "text-rose-700 bg-rose-50 border-rose-100",
    gradient: "from-rose-50/80",
  },
] as const;

const dateLabel = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export function AdminDashboardScreen() {
  const shouldReduceMotion = useReducedMotion();
  const dashboard = useAdminDashboard();
  const pendingDeposits = useAdminDeposits({ status: "pending", page: 1 });
  const pendingWithdrawals = useAdminWithdrawals({ status: "pending", page: 1 });
  const transactions = useAdminTransactions(1);

  if (dashboard.isPending)
    return <LoadingIndicator label="Loading admin dashboard…" className="p-5" />;
  if (dashboard.error)
    return (
      <p role="alert" className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
        {dashboard.error.message}
      </p>
    );

  const counts = dashboard.data?.counts;
  if (!counts) return null;
  const chartData = metrics.map(({ key, label }) => ({
    name: label,
    records: counts[key],
  }));
  const reviewCount =
    (pendingDeposits.data?.pagination.total ?? 0) +
    (pendingWithdrawals.data?.pagination.total ?? 0);
  const activity = transactions.data?.data ?? [];

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" }}
      className="mx-auto w-full max-w-7xl space-y-5 pb-8"
    >
      <header className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-6 text-white shadow-lg sm:p-8">
        <div aria-hidden="true" className="absolute -right-10 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-32 right-1/3 -z-10 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200">
              Platform overview
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Admin dashboard
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80">
              Monitor platform activity, review incoming requests, and manage your trading community.
            </p>
          </div>
          <Link
            href={reviewCount ? "/admin/deposits" : "/admin/transactions"}
            className="inline-flex h-10 w-fit items-center gap-2 rounded-xl bg-white px-4 text-xs font-bold text-blue-950 shadow-sm transition hover:bg-blue-50"
          >
            {reviewCount ? <Clock3 size={15} /> : <Activity size={15} />}
            {reviewCount ? `${reviewCount} requests to review` : "View activity"}
            <ArrowRight size={14} />
          </Link>
        </div>
        <div className="mt-6 flex items-center gap-2 text-[11px] text-blue-100/70">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
          Live counts from the platform API
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Platform totals">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          const value = counts[metric.key];
          return (
            <Link
              key={metric.key}
              href={metric.href}
              className={`group rounded-2xl border border-slate-200 bg-gradient-to-br ${metric.gradient} to-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">{metric.label}</p>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
                    {compactNumber.format(value)}
                  </p>
                </div>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl border ${metric.color}`}>
                  <Icon size={17} />
                </span>
              </div>
              <p className="mt-4 flex items-center gap-1 text-[10px] font-semibold text-slate-500 transition group-hover:text-blue-700">
                Manage {metric.label.toLowerCase()} <ArrowRight size={12} />
              </p>
            </Link>
          );
        })}
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-blue-600">
                Platform mix
              </p>
              <h2 className="mt-1 text-base font-semibold text-slate-900">
                Records by area
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Current totals returned by the admin dashboard endpoint.
              </p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <ChartNoAxesCombined size={17} />
            </span>
          </div>
          <div className="mt-5 h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 16 }}>
                <CartesianGrid stroke="#E8EEF7" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 10 }} interval={0} angle={-15} textAnchor="end" />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 10 }} />
                <Tooltip cursor={{ fill: "#EFF6FF" }} contentStyle={{ border: "1px solid #E2E8F0", borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="records" name="Records" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-amber-600">
                Needs attention
              </p>
              <h2 className="mt-1 text-base font-semibold text-slate-900">
                Review queue
              </h2>
            </div>
            <span className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-amber-50 px-2 text-sm font-bold text-amber-700">
              {reviewCount}
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            <Link href="/admin/deposits" className="flex items-center justify-between gap-3 p-4 transition hover:bg-slate-50 sm:px-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ArrowDownToLine size={16} /></span>
                <div><p className="text-sm font-semibold text-slate-800">Pending deposits</p><p className="mt-0.5 text-[10px] text-slate-500">Requests waiting for review</p></div>
              </div>
              <span className="text-sm font-bold text-slate-900">{pendingDeposits.data?.pagination.total ?? "—"}</span>
            </Link>
            <Link href="/admin/withdrawals" className="flex items-center justify-between gap-3 p-4 transition hover:bg-slate-50 sm:px-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><ArrowUpFromLine size={16} /></span>
                <div><p className="text-sm font-semibold text-slate-800">Pending withdrawals</p><p className="mt-0.5 text-[10px] text-slate-500">Payouts waiting for review</p></div>
              </div>
              <span className="text-sm font-bold text-slate-900">{pendingWithdrawals.data?.pagination.total ?? "—"}</span>
            </Link>
          </div>
          <Link href="/admin/deposits" className="m-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#0645F5] px-3 text-xs font-semibold text-white transition hover:bg-[#3D70FF] sm:mx-5">
            Open review workspace <ArrowRight size={13} />
          </Link>
          {(pendingDeposits.error || pendingWithdrawals.error) && (
            <p role="alert" className="mx-4 mb-4 rounded-lg bg-rose-50 p-3 text-xs text-rose-700 sm:mx-5">
              Could not load all pending requests. Open the review workspace to refresh.
            </p>
          )}
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-blue-600">Latest ledger entries</p>
            <h2 className="mt-1 text-base font-semibold text-slate-900">Recent transactions</h2>
          </div>
          <Link href="/admin/transactions" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900">
            View all <ArrowRight size={13} />
          </Link>
        </div>
        {transactions.isPending ? (
          <div className="p-4"><LoadingIndicator label="Loading recent activity…" /></div>
        ) : transactions.error ? (
          <p role="alert" className="m-4 rounded-lg bg-rose-50 p-3 text-xs text-rose-700">{transactions.error.message}</p>
        ) : activity.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-slate-50 text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">
                <tr><th className="px-5 py-3">Activity</th><th className="px-5 py-3">Account</th><th className="px-5 py-3">Asset / amount (USD)</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Date</th></tr>
              </thead>
              <tbody>
                {activity.slice(0, 5).map((item) => (
                  <tr key={item._id} className="border-t border-slate-100 text-xs text-slate-700">
                    <td className="px-5 py-3.5 font-semibold capitalize text-slate-900">{cleanDisplayName(item.kind)}</td>
                    <td className="px-5 py-3.5 font-mono text-[10px]">{item.userId.slice(0, 8)}…</td>
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-slate-900">
                        {Number.isFinite(Number(item.amountUSD))
                          ? usdFormat.format(Number(item.amountUSD))
                          : "USD amount unavailable"}
                      </span>{" "}
                      · {item.asset}
                    </td>
                    <td className="px-5 py-3.5"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold capitalize text-emerald-700">{item.status}</span></td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">{dateLabel(item.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center px-4 py-10 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400"><Activity size={18} /></span>
            <p className="mt-3 text-sm font-semibold text-slate-800">No transactions yet</p>
            <p className="mt-1 text-xs text-slate-500">New ledger activity will appear here.</p>
          </div>
        )}
      </section>
    </motion.main>
  );
}
