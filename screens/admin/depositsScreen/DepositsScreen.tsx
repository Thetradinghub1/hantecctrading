"use client";
import { useState } from "react";
import AdminResourceTable from "../shared/AdminResourceTable";
import { useAdminDeposits, useReviewDeposit } from "@/features/deposits/hooks";
import { displayStatus } from "../adminScreen/adminData";
import type { AdminRow } from "../adminScreen/adminData";
import RejectReasonModal from "../shared/RejectReasonModal";

export default function DepositsScreen() {
  const [page, setPage] = useState(1);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const deposits = useAdminDeposits({ page });
  const review = useReviewDeposit();
  const rows: AdminRow[] = (deposits.data?.data ?? []).map((deposit) => ({
    id: deposit._id,
    name: deposit.userId,
    amount:
      deposit.amountUSD === undefined ? undefined : Number(deposit.amountUSD),
    asset: deposit.asset,
    network: deposit.network,
    detail: deposit.label ?? "No active address",
    date: new Date(deposit.createdAt).toLocaleDateString(),
    status: displayStatus(deposit.status),
  }));
  return (
    <>
    <AdminResourceTable
      title="Deposits"
      description="Approve or reject deposit requests."
      resource="deposits"
      rows={rows}
      columns={[
        { key: "id", label: "Deposit ID" },
        { key: "name", label: "User ID" },
        { key: "asset", label: "Asset" },
        { key: "network", label: "Network" },
        { key: "amount", label: "Amount (USD)" },
        { key: "date", label: "Created" },
        { key: "detail", label: "Deposit label" },
      ]}
      statuses={["Draft", "Pending", "Approved", "Rejected"]}
      loading={deposits.isPending}
      error={deposits.error?.message ?? review.error?.message}
      actionsDisabled={review.isPending}
      actionLabel={(row) => (row.status === "Pending" ? "Approve" : null)}
      onAction={(row) => review.mutate({ id: row.id, decision: "approve" })}
      secondaryActionLabel={(row) =>
        row.status === "Pending" ? "Reject" : null
      }
      onSecondaryAction={(row) => {
        review.reset();
        setRejectingId(row.id);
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
    </>
  );
}
