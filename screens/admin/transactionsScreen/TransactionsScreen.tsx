"use client";
import { useState } from "react";
import AdminResourceTable from "../shared/AdminResourceTable";
import { useAdminTransactions } from "@/features/transactions/hooks";
import { displayStatus } from "../adminScreen/adminData";
import type { AdminRow } from "../adminScreen/adminData";

export default function TransactionsScreen() {
  const [page, setPage] = useState(1);
  const transactions = useAdminTransactions(page);
  const rows: AdminRow[] = (transactions.data?.data ?? []).map((item) => ({
    id: item._id,
    name: item.userId,
    amount: Number(item.amountUSD),
    asset: item.asset,
    type: item.kind,
    detail: item.reference,
    date: new Date(item.createdAt).toLocaleDateString(),
    status: displayStatus(item.status),
  }));
  return (
    <AdminResourceTable
      title="Transactions"
      description="Review ledger entries returned by the API."
      resource="transactions"
      rows={rows}
      columns={[
        { key: "id", label: "Transaction ID" },
        { key: "name", label: "User ID" },
        { key: "type", label: "Kind" },
        { key: "asset", label: "Asset" },
        { key: "amount", label: "Amount (USD)" },
        { key: "date", label: "Date" },
        { key: "detail", label: "Reference" },
      ]}
      statuses={["Completed"]}
      loading={transactions.isPending}
      error={transactions.error?.message}
      pagination={transactions.data?.pagination}
      onPageChange={setPage}
    />
  );
}
