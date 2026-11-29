"use client";
import { useState } from "react";
import AdminResourceTable from "../shared/AdminResourceTable";
import { useAdminUsers, useChangeUserStatus } from "@/features/users/hooks";
import { displayStatus } from "../adminScreen/adminData";
import type { AdminRow } from "../adminScreen/adminData";

export default function UsersScreen() {
  const [page, setPage] = useState(1);
  const users = useAdminUsers({ page });
  const changeStatus = useChangeUserStatus();
  const rows: AdminRow[] = (users.data?.data ?? []).map((user) => ({
    id: user._id,
    name: user.fullName,
    email: user.email,
    date: new Date(user.createdAt).toLocaleDateString(),
    status: displayStatus(user.status),
    type: user.role,
    detail: user.phoneNumber ?? undefined,
  }));
  return (
    <AdminResourceTable
      title="Users"
      description="Manage account status. Pending accounts must finish confirmation before they can be suspended."
      resource="users"
      rows={rows}
      columns={[
        { key: "id", label: "User ID" },
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "date", label: "Joined" },
        { key: "type", label: "Role" },
      ]}
      statuses={["Pending", "Active", "Suspended"]}
      types={["user", "admin"]}
      loading={users.isPending}
      error={users.error?.message ?? changeStatus.error?.message}
      actionLabel={(row) => {
        if (row.status === "Pending") return null;
        return row.status === "Suspended" ? "Activate" : "Suspend";
      }}
      onAction={(row) =>
        changeStatus.mutate({
          id: row.id,
          status: row.status === "Suspended" ? "active" : "suspended",
        })
      }
      pagination={users.data?.pagination}
      onPageChange={setPage}
    />
  );
}
