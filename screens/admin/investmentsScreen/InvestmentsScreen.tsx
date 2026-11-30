"use client";
import { useState } from "react";
import AdminResourceTable from "../shared/AdminResourceTable";
import {
  useAdminInvestments,
  useCloseInvestment,
} from "@/features/investments/hooks";
import { displayStatus } from "../adminScreen/adminData";
import type { AdminRow } from "../adminScreen/adminData";
import { cleanDisplayName } from "@/shared/utils/display";

export default function InvestmentsScreen() {
  const [page, setPage] = useState(1);
  const investments = useAdminInvestments({ page });
  const close = useCloseInvestment();
  const rows: AdminRow[] = (investments.data?.data ?? []).map((investment) => ({
    id: investment._id,
    name: cleanDisplayName(investment.targetName),
    amount: Number(investment.amountUSD),
    asset: investment.asset,
    date: new Date(investment.createdAt).toLocaleDateString(),
    status: displayStatus(investment.status),
    detail: investment.userId,
  }));
  return (
    <AdminResourceTable
      title="Investments"
      description="Review account investments and close active allocations."
      resource="investments"
      rows={rows}
      columns={[
        { key: "id", label: "Investment ID" },
        { key: "detail", label: "User ID" },
        { key: "name", label: "Plan" },
        { key: "asset", label: "Asset" },
        { key: "amount", label: "Amount (USD)" },
        { key: "date", label: "Opened" },
      ]}
      statuses={["Active", "Closed"]}
      loading={investments.isPending}
      error={investments.error?.message ?? close.error?.message}
      actionLabel={(row) => (row.status === "Active" ? "Close" : null)}
      onAction={(row) => close.mutate(row.id)}
      pagination={investments.data?.pagination}
      onPageChange={setPage}
    />
  );
}