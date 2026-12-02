"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, LoaderCircle, X } from "lucide-react";
import AdminResourceTable from "../shared/AdminResourceTable";
import {
  useAdminDeposits,
  useDeleteAdminDeposit,
  useReviewDeposit,
} from "@/features/deposits/hooks";
import { displayStatus } from "../adminScreen/adminData";
import type { AdminRow } from "../adminScreen/adminData";
import RejectReasonModal from "../shared/RejectReasonModal";

export default function DepositsScreen() {
  const [page, setPage] = useState(1);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<{
    id: string;
    label: string;
    status: string;
  } | null>(null);
  const deposits = useAdminDeposits({ page });
  const review = useReviewDeposit();
  const deleteDeposit = useDeleteAdminDeposit();
  const rows: AdminRow[] = (deposits.data?.data ?? []).map((deposit) => {
    const usdAmount = deposit.amountUSD ? Number(deposit.amountUSD) : NaN;
    const hasUsdAmount = Number.isFinite(usdAmount);
    return {
      id: deposit._id,
      name: deposit.accountName ?? "Deleted account",
      amount: hasUsdAmount ? usdAmount : Number(deposit.amount),
      amountDisplay: hasUsdAmount
        ? undefined
        : `${deposit.amount} ${deposit.asset}`,
      asset: deposit.asset,
      network: deposit.network,
      detail: deposit.label,
      date: new Date(deposit.createdAt).toLocaleDateString(),
      status: displayStatus(deposit.status),
    };
  });

  function closeDelete() {
    if (deleteDeposit.isPending) return;
    setDeleting(null);
    deleteDeposit.reset();
  }

  return (
    <>
      <AdminResourceTable
        title="Deposits"
        description="Approve or reject deposit requests."
        resource="deposits"
        rows={rows}
        columns={[
          { key: "name", label: "Account name" },
          { key: "asset", label: "Asset" },
          { key: "network", label: "Network" },
          { key: "amount", label: "Amount (USD when available)" },
          { key: "date", label: "Created" },
          { key: "detail", label: "Deposit label" },
        ]}
        statuses={["Draft", "Pending", "Approved", "Rejected"]}
        loading={deposits.isPending}
        error={deposits.error?.message ?? review.error?.message}
        actionsDisabled={review.isPending || deleteDeposit.isPending}
        actionLabel={(row) => (row.status === "Pending" ? "Approve" : null)}
        onAction={(row) => review.mutate({ id: row.id, decision: "approve" })}
        secondaryActionLabel={(row) =>
          row.status === "Pending" ? "Reject" : null
        }
        onSecondaryAction={(row) => {
          review.reset();
          setRejectingId(row.id);
        }}
        deleteActionLabel={() => "Delete"}
        deleteAction={(row) => {
          deleteDeposit.reset();
          setDeleting({
            id: row.id,
            label: `${row.name} · ${row.amountDisplay ?? (typeof row.amount === "number" ? `$${row.amount.toFixed(2)}` : "deposit")} ${row.asset ?? ""}`.trim(),
            status: row.status,
          });
        }}
        pagination={deposits.data?.pagination}
        onPageChange={setPage}
      />
      {rejectingId && (
        <RejectReasonModal
          title="Reject deposit"
          description="Enter the reason this deposit request is being rejected. The user may see this reason."
          error={review.error?.message}
          pending={review.isPending}
          onClose={() => {
            if (review.isPending) return;
            setRejectingId(null);
            review.reset();
          }}
          onConfirm={async (reason) => {
            await review.mutateAsync({
              id: rejectingId,
              decision: "reject",
              reason,
            });
            setRejectingId(null);
          }}
        />
      )}
      {deleting &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeDelete();
            }}
          >
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-deposit-title"
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                    <AlertTriangle size={16} />
                  </span>
                  <h2
                    id="delete-deposit-title"
                    className="text-base font-semibold text-slate-900"
                  >
                    Delete deposit?
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close delete confirmation"
                  disabled={deleteDeposit.isPending}
                  onClick={closeDelete}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="grid gap-3 p-4">
                <p className="text-sm text-slate-700">
                  Permanently delete the deposit{" "}
                  <strong>{deleting.label}</strong>? This cannot be undone.
                </p>
                {deleting.status === "Approved" && (
                  <p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                    This deposit was already approved and credited. Deleting
                    removes the record only; the user&apos;s balance is not
                    changed.
                  </p>
                )}
                {deleteDeposit.error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700"
                  >
                    {deleteDeposit.error.message}
                  </p>
                )}
                <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    disabled={deleteDeposit.isPending}
                    onClick={closeDelete}
                    className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleteDeposit.isPending}
                    onClick={async () => {
                      try {
                        await deleteDeposit.mutateAsync(deleting.id);
                        setDeleting(null);
                      } catch {
                        // Keep the dialog open and show the API error.
                      }
                    }}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {deleteDeposit.isPending && (
                      <LoaderCircle size={13} className="animate-spin" />
                    )}
                    {deleteDeposit.isPending ? "Deleting…" : "Delete permanently"}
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