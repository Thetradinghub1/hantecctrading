"use client";
import { useState } from "react";
import AdminResourceTable from "../shared/AdminResourceTable";
import {
  useAdminWithdrawals,
  useReviewWithdrawal,
} from "@/features/withdrawals/hooks";
import { displayStatus } from "../adminScreen/adminData";
import type { AdminRow } from "../adminScreen/adminData";
import RejectReasonModal from "../shared/RejectReasonModal";

export default function WithdrawalsScreen() {
  const [page, setPage] = useState(1);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const withdrawals = useAdminWithdrawals({ page });
  const review = useReviewWithdrawal();
  const rows: AdminRow[] = (withdrawals.data?.data ?? []).map((request) => ({
    id: request._id,
    name: request.fullName,
    amount:
      request.amountUSD === undefined ? undefined : Number(request.amountUSD),
    asset: request.asset,
    network: request.network,
    date: new Date(request.createdAt).toLocaleDateString(),
    status: displayStatus(request.status),
    detail: request.destination,
  }));
  return (
    <>
    <AdminResourceTable
      title="Withdrawals"
      description="Review payout requests and update their status."
      resource="withdrawals"
      rows={rows}
      columns={[
        { key: "id", label: "Request ID" },
        { key: "name", label: "Account name" },
        { key: "asset", label: "Asset" },
        { key: "network", label: "Network" },
        { key: "amount", label: "Amount (USD)" },
        { key: "date", label: "Created" },
      ]}
      statuses={["Pending", "Approved", "Completed", "Rejected"]}
      loading={withdrawals.isPending}
      error={withdrawals.error?.message ?? review.error?.message}
      actionsDisabled={review.isPending}
      actionLabel={(row) =>
        row.status === "Pending"
          ? "Approve"
          : row.status === "Approved"
            ? "Complete"
            : null
      }
      onAction={(row) =>
        review.mutate({
          id: row.id,
          decision: row.status === "Pending" ? "approve" : "complete",
        })
      }
      secondaryActionLabel={(row) =>
        ["Pending", "Approved"].includes(row.status) ? "Reject" : null
      }
      onSecondaryAction={(row) => {
        review.reset();
        setRejectingId(row.id);
      }}
      pagination={withdrawals.data?.pagination}
      onPageChange={setPage}
    />
    {rejectingId && (
      <RejectReasonModal
        title="Reject withdrawal"
        description="Enter the reason this withdrawal request is being rejected. The user may see this reason."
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
