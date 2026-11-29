"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import AdminResourceTable from "../shared/AdminResourceTable";
import CreateInvestmentModal from "./CreateInvestmentModal";
import {
  useAdminInvestments,
  useCloseInvestment,
} from "@/features/investments/hooks";
import { displayStatus } from "../adminScreen/adminData";
import type { AdminRow } from "../adminScreen/adminData";
import { cleanDisplayName } from "@/shared/utils/display";

export default function TradesScreen() {
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const investments = useAdminInvestments({ page });
  const close = useCloseInvestment();
  const rows: AdminRow[] = (investments.data?.data ?? []).map((investment) => ({
    id: investment._id,
    name: cleanDisplayName(investment.targetName),
    amount: Number(investment.amount),
    asset: investment.asset,
    date: new Date(investment.createdAt).toLocaleDateString(),
    status: displayStatus(investment.status),
    detail: investment.userId,
  }));
  return (
    <>
      <AdminResourceTable
        title="Investments"
        description="Review account investments, create new ones and close active allocations."
        resource="investments"
        rows={rows}
        columns={[
          { key: "id", label: "Investment ID" },
          { key: "detail", label: "User ID" },
          { key: "name", label: "Plan" },
          { key: "asset", label: "Asset" },
          { key: "amount", label: "Native amount" },
          { key: "date", label: "Opened" },
        ]}
        headerAction={
          <button
            type="button"
            onClick={() => {
              setNotice("");
              setCreateOpen(true);
            }}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Create investment
          </button>
        }
        statuses={["Active", "Closed"]}
        loading={investments.isPending}
        error={investments.error?.message ?? close.error?.message}
        actionLabel={(row) => (row.status === "Active" ? "Close" : null)}
        onAction={(row) => close.mutate(row.id)}
        pagination={investments.data?.pagination}
        onPageChange={setPage}
      />
      {notice && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          {notice}
        </p>
      )}
      {createOpen && (
        <CreateInvestmentModal
          onClose={() => setCreateOpen(false)}
          onCreated={setNotice}
        />
      )}
    </>
  );
}