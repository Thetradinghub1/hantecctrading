"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, LoaderCircle, X } from "lucide-react";
import AdminResourceTable from "../shared/AdminResourceTable";
import {
  useAdminInvestments,
  useCloseInvestment,
  useDeleteAdminInvestment,
} from "@/features/investments/hooks";
import { displayStatus } from "../adminScreen/adminData";
import type { AdminRow } from "../adminScreen/adminData";
import { cleanDisplayName } from "@/shared/utils/display";

const quoteFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 10,
});
const usdFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatNativeAmount(value: string, asset: string) {
  if (!value.trim() || !Number.isFinite(Number(value))) {
    return "Amount unavailable";
  }
  const [whole, fraction] = value.split(".");
  const groupedWhole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const normalizedFraction = fraction?.replace(/0+$/, "");
  return `${groupedWhole}${normalizedFraction ? `.${normalizedFraction}` : ""} ${asset}`;
}

function formatDateTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}

function formatQuote(value?: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? quoteFormat.format(value)
    : "—";
}

function formatUsdTarget(value?: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? usdFormat.format(value)
    : "—";
}

export default function InvestmentsScreen() {
  const [page, setPage] = useState(1);
  const [deletingInvestment, setDeletingInvestment] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const investments = useAdminInvestments({ page });
  const close = useCloseInvestment();
  const deleteInvestment = useDeleteAdminInvestment();
  const rows: AdminRow[] = (investments.data?.data ?? []).map((investment) => ({
    id: investment._id,
    name: cleanDisplayName(investment.targetName),
    amount: Number(investment.amount),
    amountDisplay: formatNativeAmount(investment.amount, investment.asset),
    asset: investment.asset,
    ticker: investment.ticker,
    entryPrice: formatQuote(investment.entryPrice),
    currentMarketPrice: formatQuote(investment.currentMarketPrice),
    priceUpdatedAt: formatDateTime(investment.priceUpdatedAt),
    maturityTarget: formatUsdTarget(investment.maturityTarget),
    date: new Date(investment.createdAt).toLocaleDateString(),
    status: displayStatus(investment.status),
    detail: investment.userId,
  }));
  return (
    <>
      <AdminResourceTable
        title="Investments"
        description="Review account investments, close active allocations, or delete records."
        resource="investments"
        rows={rows}
        columns={[
          { key: "id", label: "Investment ID" },
          { key: "detail", label: "User ID" },
          { key: "name", label: "Plan" },
          { key: "asset", label: "Asset" },
          { key: "ticker", label: "Ticker" },
          { key: "entryPrice", label: "Entry price" },
          { key: "currentMarketPrice", label: "Current price" },
          { key: "priceUpdatedAt", label: "Price updated" },
          { key: "maturityTarget", label: "Maturity target (USD)" },
          { key: "amount", label: "Amount" },
          { key: "date", label: "Opened" },
        ]}
        statuses={["Active", "Closed"]}
        loading={investments.isPending}
        error={investments.error?.message ?? close.error?.message}
        actionsDisabled={close.isPending || deleteInvestment.isPending}
        actionLabel={(row) => (row.status === "Active" ? "Close" : null)}
        onAction={(row) => close.mutate(row.id)}
        deleteActionLabel={() => "Delete"}
        deleteAction={(row) => {
          deleteInvestment.reset();
          setDeletingInvestment({ id: row.id, name: row.name ?? "investment" });
        }}
        pagination={investments.data?.pagination}
        onPageChange={setPage}
      />
      {deletingInvestment &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (
                event.target === event.currentTarget &&
                !deleteInvestment.isPending
              ) {
                setDeletingInvestment(null);
                deleteInvestment.reset();
              }
            }}
          >
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-investment-title"
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                    <AlertTriangle size={16} />
                  </span>
                  <h2
                    id="delete-investment-title"
                    className="text-base font-semibold text-slate-900"
                  >
                    Delete investment?
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close delete confirmation"
                  disabled={deleteInvestment.isPending}
                  onClick={() => {
                    setDeletingInvestment(null);
                    deleteInvestment.reset();
                  }}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="grid gap-3 p-4">
                <p className="text-sm text-slate-700">
                  Permanently delete <strong>{deletingInvestment.name}</strong>?
                  This cannot be undone.
                </p>
                <p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                  Deleting is different from closing. To return an active
                  investment&apos;s simulated principal, use Close instead.
                </p>
                {deleteInvestment.error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700"
                  >
                    {deleteInvestment.error.message}
                  </p>
                )}
                <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    disabled={deleteInvestment.isPending}
                    onClick={() => {
                      setDeletingInvestment(null);
                      deleteInvestment.reset();
                    }}
                    className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleteInvestment.isPending}
                    onClick={async () => {
                      try {
                        await deleteInvestment.mutateAsync(
                          deletingInvestment.id,
                        );
                        setDeletingInvestment(null);
                      } catch {
                        // Keep the dialog open and show the API error.
                      }
                    }}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {deleteInvestment.isPending && (
                      <LoaderCircle size={13} className="animate-spin" />
                    )}
                    {deleteInvestment.isPending
                      ? "Deleting…"
                      : "Delete permanently"}
                  </button>
                </div>
              </div>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}