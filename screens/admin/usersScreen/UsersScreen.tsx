"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, LoaderCircle, X } from "lucide-react";
import AdminResourceTable from "../shared/AdminResourceTable";
import {
  useAdminUsers,
  useChangeUserStatus,
  useDeleteAdminUser,
} from "@/features/users/hooks";
import { displayStatus } from "../adminScreen/adminData";
import type { AdminRow } from "../adminScreen/adminData";

export default function UsersScreen() {
  const [page, setPage] = useState(1);
  const [deletingUser, setDeletingUser] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const users = useAdminUsers({ page });
  const changeStatus = useChangeUserStatus();
  const deleteUser = useDeleteAdminUser();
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
    <>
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
        actionsDisabled={changeStatus.isPending || deleteUser.isPending}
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
        deleteAction={(row) => {
          deleteUser.reset();
          setDeletingUser({ id: row.id, name: row.name ?? "this user" });
        }}
        pagination={users.data?.pagination}
        onPageChange={setPage}
      />
      {deletingUser &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (
                event.target === event.currentTarget &&
                !deleteUser.isPending
              ) {
                setDeletingUser(null);
                deleteUser.reset();
              }
            }}
          >
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-user-title"
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-start gap-3 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                  <AlertTriangle size={19} />
                </span>
                <div>
                  <h2
                    id="delete-user-title"
                    className="text-base font-semibold text-slate-900"
                  >
                    Delete user account?
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Permanently delete {deletingUser.name}? This action cannot
                    be undone.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close delete confirmation"
                  disabled={deleteUser.isPending}
                  onClick={() => {
                    setDeletingUser(null);
                    deleteUser.reset();
                  }}
                  className="ml-auto rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>
              {deleteUser.error && (
                <p
                  role="alert"
                  className="mx-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
                >
                  {deleteUser.error.message}
                </p>
              )}
              <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
                <button
                  type="button"
                  disabled={deleteUser.isPending}
                  onClick={() => {
                    setDeletingUser(null);
                    deleteUser.reset();
                  }}
                  className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteUser.isPending}
                  onClick={async () => {
                    if (!deletingUser) return;
                    try {
                      await deleteUser.mutateAsync(deletingUser.id);
                      setDeletingUser(null);
                    } catch {
                      // Keep the dialog open and show the API error.
                    }
                  }}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                >
                  {deleteUser.isPending && (
                    <LoaderCircle size={14} className="animate-spin" />
                  )}
                  {deleteUser.isPending ? "Deleting…" : "Delete account"}
                </button>
              </div>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}
