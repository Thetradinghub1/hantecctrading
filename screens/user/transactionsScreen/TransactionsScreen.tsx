"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  Search,
  SlidersHorizontal,
  Wallet,
  X,
} from "lucide-react";

import TransactionRow from "./TransactionRow";
import type { Transaction, TransactionType } from "./transactionTypes";
import { useTransactions } from "@/features/transactions/hooks";
import { useDeposits } from "@/features/deposits/hooks";
import { useWithdrawals } from "@/features/withdrawals/hooks";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";

type DateFilter = "All time" | "Today" | "Last 7 days" | "Last 30 days";

const typeOptions = [
  "All types",
  "Deposit",
  "Withdrawal",
  "Investment",
  "Copy Trade",
] as const;

const dateOptions: DateFilter[] = [
  "All time",
  "Today",
  "Last 7 days",
  "Last 30 days",
];

const money = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const amountUsd = (value: string | undefined) => {
  if (!value?.trim()) return null;
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : null;
};

const formatUsdAmount = (value: string | undefined) => {
  const amount = amountUsd(value);
  return amount === null ? undefined : `$${money(amount)} USD`;
};

function matchesDate(dateValue: string, filter: DateFilter) {
  if (filter === "All time") return true;

  const date = new Date(dateValue);
  const now = new Date();

  if (filter === "Today") {
    return date.toDateString() === now.toDateString();
  }

  const days = filter === "Last 7 days" ? 7 : 30;
  const start = new Date(now);
  start.setDate(now.getDate() - days);
  start.setHours(0, 0, 0, 0);

  return date >= start && date <= now;
}

// Ledger entries that are internal bookkeeping and are never shown to the user:
// admin balance credits/debits and the reserve/release entries created around a withdrawal.
const isHiddenLedgerKind = (kind: unknown) => {
  const k = String(kind ?? "").toLowerCase().replace(/[\s_-]/g, "");
  return k.startsWith("admin") || k === "withdrawalreserved" || k === "withdrawalreleased";
};

export default function TransactionsScreen() {
  const [page, setPage] = useState(1);
  const transactionsQuery = useTransactions(page);
  console.log(transactionsQuery.data)
  const pendingDepositsQuery = useDeposits({ status: "pending", page });
  const pendingWithdrawalsQuery = useWithdrawals({ status: "pending", page });
  const transactions: Transaction[] = [
    ...(transactionsQuery.data?.data ?? [])
      // Internal ledger entries (admin adjustments, withdrawal reserve/release) are not shown to the user.
      .filter((item) => {
        return !isHiddenLedgerKind(item.kind);
      })
      .map((item) => {
      const normalizedKind = item.kind.toLowerCase();
      const type: TransactionType =
        normalizedKind === "admincredit"
          ? "AdminCredit"
          : normalizedKind === "admindebit"
            ? "AdminDebit"
            : normalizedKind.includes("deposit")
              ? "Deposit"
              : normalizedKind.includes("withdraw")
                ? "Withdrawal"
                : normalizedKind.includes("copy")
                  ? "Copy Trade"
                  : "Investment";
      return {
        id: item._id,
        type,
        amountLabel:
          formatUsdAmount(item.amountUSD) ?? "USD amount unavailable",
        amountUsd: amountUsd(item.amountUSD),
        asset: item.asset,
        status:
          item.status === "completed"
            ? ("Successful" as const)
            : item.status === "failed"
              ? ("Failed" as const)
              : ("Pending" as const),
        createdAt: item.createdAt,
      };
    }),
    ...(pendingDepositsQuery.data?.data ?? [])
      // Some backends also create a ledger entry for the request. In that case
      // show the ledger row only, rather than rendering the same deposit twice.
      .filter(
        (deposit) =>
          !(transactionsQuery.data?.data ?? []).some(
            (transaction) => transaction.reference === deposit._id,
          ),
      )
      .map((deposit) => ({
        id: deposit._id,
        type: "Deposit" as const,
        amountLabel:
          formatUsdAmount(deposit.amountUSD) ?? "USD amount unavailable",
        amountUsd: amountUsd(deposit.amountUSD),
        asset: deposit.asset,
        status: "Pending" as const,
        createdAt: deposit.createdAt,
      })),
    ...(pendingWithdrawalsQuery.data?.data ?? [])
      .filter(
        (withdrawal) =>
          !(transactionsQuery.data?.data ?? []).some(
            (transaction) => transaction.reference === withdrawal._id,
          ),
      )
      .map((withdrawal) => ({
        id: withdrawal._id,
        type: "Withdrawal" as const,
        amountLabel:
          formatUsdAmount(withdrawal.amountUSD) ?? "USD amount unavailable",
        amountUsd: amountUsd(withdrawal.amountUSD),
        asset: withdrawal.asset,
        status: "Pending" as const,
        createdAt: withdrawal.createdAt,
      })),
  ].sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All types");
  const [dateFilter, setDateFilter] = useState<DateFilter>("All time");

  const filteredTransactions = useMemo(() => {
    const search = query.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const matchesSearch =
        !search ||
        transaction.id.toLowerCase().includes(search) ||
        transaction.asset.toLowerCase().includes(search) ||
        transaction.status.toLowerCase().includes(search) ||
        transaction.type.toLowerCase().includes(search);

      const matchesType =
        typeFilter === "All types" || transaction.type === typeFilter;

      return (
        matchesSearch &&
        matchesType &&
        matchesDate(transaction.createdAt, dateFilter)
      );
    });
  }, [transactions, query, typeFilter, dateFilter]);

  const totalVolume = filteredTransactions.reduce(
    (sum, transaction) => sum + (transaction.amountUsd ?? 0),
    0,
  );
  const hasCompleteUsdVolume = filteredTransactions.every(
    (transaction) => transaction.amountUsd !== null,
  );
  const pendingCount = filteredTransactions.filter(
    (transaction) => transaction.status === "Pending",
  ).length;
  const successfulCount = filteredTransactions.filter(
    (transaction) => transaction.status === "Successful",
  ).length;

  const hasFilters =
    query.trim() !== "" ||
    typeFilter !== "All types" ||
    dateFilter !== "All time";

  const clearFilters = () => {
    setQuery("");
    setTypeFilter("All types");
    setDateFilter("All time");
    setPage(1);
  };

  return (
    <main className="w-full space-y-6">
      {(transactionsQuery.isPending ||
        pendingDepositsQuery.isPending ||
        pendingWithdrawalsQuery.isPending) && (
        <LoadingIndicator label="Loading transactions…" />
      )}
      {(transactionsQuery.error ||
        pendingDepositsQuery.error ||
        pendingWithdrawalsQuery.error) && (
        <p
          role="alert"
          className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
        >
          {transactionsQuery.error?.message ??
            pendingDepositsQuery.error?.message ??
            pendingWithdrawalsQuery.error?.message}
        </p>
      )}
      {/* HEADER */}
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#0645F5]">
            Account activity
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Transaction history
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Track and manage all your account transactions.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-[#FFFFFF] px-3 py-2 text-[10px] font-medium text-slate-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Activity overview
        </span>
      </header>

      {/* SUMMARY CARDS */}
      <section
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        aria-label="Transaction summary"
      >
        <div className="rounded-xl border border-slate-200 bg-[#FFFFFF] p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">
              Total transactions
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#0645F5]/20 bg-[#0645F5]/10 text-[#0645F5]">
              <Wallet size={16} />
            </span>
          </div>
          <p className="mt-4 text-2xl font-semibold text-slate-900">
            {filteredTransactions.length}
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            Matching your current filters
          </p>
        </div>

        <div className="rounded-xl border border-blue-500/15 bg-[#FFFFFF] p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">
              Pending
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-400">
              <Clock3 size={16} />
            </span>
          </div>
          <p className="mt-4 text-2xl font-semibold text-blue-400">
            {pendingCount}
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            Awaiting confirmation
          </p>
        </div>

        <div className="rounded-xl border border-emerald-400/15 bg-[#FFFFFF] p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">
              Successful
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
              <ArrowDownLeft size={16} />
            </span>
          </div>
          <p className="mt-4 text-2xl font-semibold text-emerald-400">
            {successfulCount}
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            Completed transactions
          </p>
        </div>
      </section>

      {/* FILTER BAR */}
      <section className="rounded-xl border border-slate-200 bg-[#FFFFFF] p-4">
        <div className="mb-3 flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-[#0645F5]" />
          <p className="text-xs font-semibold text-slate-900">
            Find a transaction
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(220px,1fr)_190px_190px_auto]">
          <label className="relative">
            <span className="sr-only">Search transactions</span>
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by ID, asset or status..."
              className="h-11 w-full rounded-lg border border-slate-200 bg-[#FFFFFF] pl-9 pr-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-[#0645F5]/50"
            />
          </label>

          <label className="relative">
            <span className="sr-only">Filter by date</span>
            <CalendarDays
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(event.target.value as DateFilter)
              }
              className="h-11 w-full appearance-none rounded-lg border border-slate-200 bg-[#FFFFFF] pl-9 pr-9 text-xs text-slate-700 outline-none focus:border-[#0645F5]/50"
            >
              {dateOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown
              size={13}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
          </label>

          <label className="relative">
            <span className="sr-only">Filter by transaction type</span>
            <ArrowLeftRight
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="h-11 w-full appearance-none rounded-lg border border-slate-200 bg-[#FFFFFF] pl-9 pr-9 text-xs text-slate-700 outline-none focus:border-[#0645F5]/50"
            >
              {typeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown
              size={13}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
          </label>

          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition hover:border-[#0645F5]/30 hover:text-[#3D70FF] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <X size={13} />
            Clear filters
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filteredTransactions.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {(transactionsQuery.data?.pagination.total ?? 0) +
                (pendingDepositsQuery.data?.pagination.total ?? 0) +
                (pendingWithdrawalsQuery.data?.pagination.total ?? 0)}
            </span>{" "}
            transactions
          </p>
          {hasFilters && (
            <p className="text-[10px] text-[#0645F5]">Filters applied</p>
          )}
        </div>
      </section>

      {/* TRANSACTION TABLE */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-[#FFFFFF]">
        <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              All transactions
            </h2>
            <p className="mt-1 text-[10px] text-slate-500">
              Your recent deposits, withdrawals and other activity.
            </p>
          </div>
          <span className="text-[10px] text-slate-500">
            Volume:{" "}
            <span className="font-semibold text-slate-700">
              {hasCompleteUsdVolume
                ? `$${money(totalVolume)} USD`
                : "USD total unavailable"}
            </span>
          </span>
        </div>

        {filteredTransactions.length > 0 ? (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead className="bg-[#FFFFFF]">
                <tr>
                  {[
                    "Transaction ID",
                    "Type",
                    "Amount (USD)",
                    "Asset",
                    "Status",
                    "Date",
                    "",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-3.5 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((transaction) => (
                  <TransactionRow
                    key={transaction.id}
                    transaction={transaction}
                  />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white/[0.03] text-slate-500">
              <Search size={19} />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-slate-900">
              No transactions found
            </h3>
            <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
              Try changing your search or adjusting the date and transaction
              type filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 text-xs font-semibold text-[#0645F5] hover:text-[#3D70FF]"
            >
              Clear all filters
            </button>
          </div>
        )}
        {(transactionsQuery.data?.pagination ||
          pendingDepositsQuery.data?.pagination ||
          pendingWithdrawalsQuery.data?.pagination) && (
          <footer className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
            <p className="text-xs text-slate-500">
              Page {page} of{" "}
              {Math.max(
                transactionsQuery.data?.pagination.totalPages ?? 1,
                pendingDepositsQuery.data?.pagination.totalPages ?? 1,
                pendingWithdrawalsQuery.data?.pagination.totalPages ?? 1,
              )}
            </p>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={
                  !transactionsQuery.data?.pagination.hasNextPage &&
                  !pendingDepositsQuery.data?.pagination.hasNextPage &&
                  !pendingWithdrawalsQuery.data?.pagination.hasNextPage
                }
                onClick={() => setPage((current) => current + 1)}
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