"use client";
import { useState, type FormEvent } from "react";
import { AlertTriangle, LoaderCircle, Plus, X } from "lucide-react";
import AdminResourceTable from "../shared/AdminResourceTable";
import {
  useAdminExpertTraders,
  useCreateExpertTrader,
  useDeleteExpertTrader,
  useUpdateExpertTrader,
} from "@/features/expert-traders/hooks";
import { displayStatus } from "../adminScreen/adminData";
import type { AdminRow } from "../adminScreen/adminData";
import { cleanDisplayName } from "@/shared/utils/display";

export default function ExpertsScreen() {
  const [page, setPage] = useState(1);
  const experts = useAdminExpertTraders(page);
  const create = useCreateExpertTrader();
  const update = useUpdateExpertTrader();
  const remove = useDeleteExpertTrader();
  const [formOpen, setFormOpen] = useState(false);
  const [editingExpertId, setEditingExpertId] = useState<string | null>(null);
  const [deletingExpert, setDeletingExpert] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    specialization: "",
    active: true,
  });
  const records = experts.data?.data ?? [];
  const formPending = create.isPending || update.isPending;
  const formError = editingExpertId ? update.error : create.error;

  function openAddForm() {
    create.reset();
    update.reset();
    setEditingExpertId(null);
    setForm({ name: "", description: "", specialization: "", active: true });
    setFormOpen(true);
  }

  function openEditForm(row: AdminRow) {
    const trader = records.find((item) => item._id === row.id);
    if (!trader) return;
    create.reset();
    update.reset();
    setEditingExpertId(trader._id);
    setForm({
      name: trader.name,
      description: trader.description,
      specialization: trader.specialization,
      active: trader.active,
    });
    setFormOpen(true);
  }

  function closeForm() {
    if (formPending) return;
    setFormOpen(false);
    setEditingExpertId(null);
    setForm({ name: "", description: "", specialization: "", active: true });
  }

  async function submitExpert(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      if (editingExpertId) {
        await update.mutateAsync({ id: editingExpertId, ...form });
      } else {
        await create.mutateAsync(form);
      }
      setFormOpen(false);
      setEditingExpertId(null);
      setForm({ name: "", description: "", specialization: "", active: true });
    } catch {
      // Keep the modal open and show the API error.
    }
  }

  async function confirmDelete() {
    if (!deletingExpert) return;
    try {
      await remove.mutateAsync(deletingExpert.id);
      setDeletingExpert(null);
    } catch {
      // Keep the dialog open and show the API error.
    }
  }

  function closeDeleteDialog() {
    if (remove.isPending) return;
    setDeletingExpert(null);
    remove.reset();
  }

  const rows: AdminRow[] = records.map((trader) => ({
    id: trader._id,
    name: cleanDisplayName(trader.name),
    type: trader.specialization,
    detail: trader.description,
    date: new Date(trader.createdAt).toLocaleDateString(),
    status: trader.active ? "Active" : "Inactive",
  }));
  return (
    <>
    <AdminResourceTable
      title="Expert traders"
      description="Review and activate expert trader profiles."
      headerAction={
        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700 sm:self-center"
        >
          <Plus className="h-3.5 w-3.5" /> Add expert
        </button>
      }
      resource="expert traders"
      rows={rows}
      columns={[
        { key: "id", label: "Profile ID" },
        { key: "name", label: "Name" },
        { key: "type", label: "Specialization" },
        { key: "detail", label: "Description" },
        { key: "date", label: "Created" },
      ]}
      statuses={["Active", "Inactive"]}
      loading={experts.isPending}
      error={experts.error?.message ?? update.error?.message ?? remove.error?.message}
      actionsDisabled={update.isPending || remove.isPending}
      actionLabel={(row) =>
        row.status === "Active" ? "Deactivate" : "Activate"
      }
      editAction={openEditForm}
      onAction={(row) => {
        const trader = records.find((item) => item._id === row.id);
        if (trader)
          update.mutate({
            id: trader._id,
            name: trader.name,
            description: trader.description,
            specialization: trader.specialization,
            active: !trader.active,
          });
      }}
      secondaryActionLabel={() => "Delete"}
      onSecondaryAction={(row) => {
        remove.reset();
        setDeletingExpert({ id: row.id, name: row.name });
      }}
      pagination={experts.data?.pagination}
      onPageChange={setPage}
    />
      {formOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="expert-form-title"
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">
                  Expert profiles
                </p>
                <h2
                  id="expert-form-title"
                  className="mt-1 text-lg font-bold text-slate-950"
                >
                  {editingExpertId ? "Update expert trader" : "Add expert trader"}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close expert form"
                disabled={formPending}
                onClick={closeForm}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submitExpert} className="grid gap-3 p-5">
              <label className="text-xs font-semibold text-slate-700">
                Name
                <input
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Specialization
                <input
                  required
                  maxLength={120}
                  value={form.specialization}
                  onChange={(event) =>
                    setForm({ ...form, specialization: event.target.value })
                  }
                  placeholder="Crypto, equities, forex…"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Description
                <textarea
                  required
                  maxLength={1000}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  className="mt-1 min-h-20 w-full rounded-lg border border-slate-200 p-2.5 text-sm font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) =>
                    setForm({ ...form, active: event.target.checked })
                  }
                  className="h-4 w-4 accent-blue-600"
                />
                {editingExpertId ? "Active" : "Active immediately"}
              </label>
              {formError && (
                <p
                  role="alert"
                  className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
                >
                  {formError.message}
                </p>
              )}
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  disabled={formPending}
                  onClick={closeForm}
                  className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={formPending}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {formPending && (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {editingExpertId
                    ? update.isPending
                      ? "Updating…"
                      : "Save changes"
                    : create.isPending
                      ? "Adding…"
                      : "Add expert"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {deletingExpert && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDeleteDialog();
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-expert-title"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start gap-3 p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                <AlertTriangle size={19} />
              </span>
              <div>
                <h2
                  id="delete-expert-title"
                  className="text-base font-semibold text-slate-900"
                >
                  Delete expert profile?
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Delete {deletingExpert.name}? The API deactivates the profile
                  rather than permanently removing it.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close delete confirmation"
                disabled={remove.isPending}
                onClick={closeDeleteDialog}
                className="ml-auto rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>
            {remove.error && (
              <p
                role="alert"
                className="mx-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
              >
                {remove.error.message}
              </p>
            )}
            <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
              <button
                type="button"
                disabled={remove.isPending}
                onClick={closeDeleteDialog}
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={remove.isPending}
                onClick={() => void confirmDelete()}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
              >
                {remove.isPending && (
                  <LoaderCircle size={14} className="animate-spin" />
                )}
                {remove.isPending ? "Deleting…" : "Delete profile"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
