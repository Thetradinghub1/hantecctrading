"use client";
import { useState } from "react";
import AdminResourceTable from "../shared/AdminResourceTable";
import {
  useAdminCopyTrades,
  useCloseAdminCopyTrade,
} from "@/features/copy-trading/hooks";
import { displayStatus } from "../adminScreen/adminData";
import type { AdminRow } from "../adminScreen/adminData";
import { cleanDisplayName } from "@/shared/utils/display";

export default function CopyTradingScreen() {
  const [page, setPage] = useState(1);
  const copies = useAdminCopyTrades(page);
  const close = useCloseAdminCopyTrade();
  const rows: AdminRow[] = (copies.data?.data ?? []).map((copy) => ({
    id: copy._id,
    accountName: copy.accountName ?? "Deleted account",
    name: cleanDisplayName(copy.targetName),
    amount: Number(copy.amountUSD),
    asset: copy.targetSnapshot?.specialization ?? "—",
    date: new Date(copy.createdAt).toLocaleDateString(),
    status: displayStatus(copy.status),
    detail: copy.userId,
  }));
  return (
    <AdminResourceTable
      title="Copy trading"
      description="Review and close active copy allocations."
      resource="copy trades"
      rows={rows}
      columns={[
        { key: "accountName", label: "Account name" },
        { key: "id", label: "Copy ID" },
        { key: "detail", label: "User ID" },
        { key: "name", label: "Trader" },
        { key: "asset", label: "Specialization" },
        { key: "amount", label: "Amount (USD)" },
        { key: "date", label: "Created" },
      ]}
      statuses={["Active", "Closed"]}
      loading={copies.isPending}
      error={copies.error?.message ?? close.error?.message}
      actionLabel={(row) => (row.status === "Active" ? "Close" : null)}
      onAction={(row) => close.mutate(row.id)}
      pagination={copies.data?.pagination}
      onPageChange={setPage}
    />
  );
}