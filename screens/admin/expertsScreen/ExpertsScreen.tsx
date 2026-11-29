"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronDown, LoaderCircle, Plus, X } from "lucide-react";
import AdminResourceTable from "../shared/AdminResourceTable";
import {
  useAdminExpertTraders,
  useCreateExpertTrader,
  useDeleteExpertTrader,
  useUpdateExpertTrader,
  type AdminExpertTraderInput,
} from "@/features/expert-traders/hooks";
import type {
  ExpertTrader,
  ExpertTraderRisk,
} from "@/features/expert-traders/types";
import type { AdminRow } from "../adminScreen/adminData";
import { cleanDisplayName } from "@/shared/utils/display";
import ConfirmDeleteDialog from "@/shared/ui/ConfirmDeleteDialog";

const tradingStyles = [
  "Scalping",
  "Day trading",
  "Swing trading",
  "Position trading",
  "Trend following",
  "Momentum trading",
  "Mean reversion",
  "Breakout trading",
  "Range trading",
  "Grid trading",
  "Arbitrage",
  "Market making",
  "News / event-driven",
  "Fundamental analysis",
  "Technical analysis",
  "Quantitative / algorithmic",
  "Buy and hold",
];

const specializations = [
  "Cryptocurrency",
  "Forex",
  "Stocks / equities",
  "Indices",
  "Commodities",
  "Precious metals",
  "Energy",
  "Bonds / fixed income",
  "ETFs",
  "Options",
  "Futures",
  "DeFi",
  "Digital assets",
  "Real estate",
  "CFDs",
];

type ExpertTraderForm = {
  name: string;
  description: string;
  specialization: string[];
  active: boolean;
  tradeStyle: string;
  percentageChange: string;
  winRate: string;
  risk: ExpertTraderRisk | "";
};

const emptyExpertTraderForm = (): ExpertTraderForm => ({
  name: "",
  description: "",
  specialization: [],
  active: true,
  tradeStyle: "",
  percentageChange: "",
  winRate: "",
  risk: "",
});

function formFromTrader(trader: ExpertTrader): ExpertTraderForm {
  return {
    name: trader.name,
    description: trader.description,
    specialization: Array.from(
      new Set(
        trader.specialization
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    ),
    active: trader.active,
    tradeStyle: trader.tradeStyle ?? "",
    percentageChange:
      trader.percentageChange === null ? "" : String(trader.percentageChange),
    winRate: trader.winRate === null ? "" : String(trader.winRate),
    risk: trader.risk ?? "",
  };
}

function buildExpertTraderInput(
  form: ExpertTraderForm,
): AdminExpertTraderInput {
  const input: AdminExpertTraderInput = {
    name: form.name,
    description: form.description,
    specialization: form.specialization.join(", "),
    active: form.active,
  };
  const tradeStyle = form.tradeStyle.trim();
  if (tradeStyle) input.tradeStyle = tradeStyle;
  if (form.percentageChange.trim() !== "") {
    const percentageChange = Number(form.percentageChange);
    if (Number.isFinite(percentageChange)) {
      input.percentageChange = percentageChange;
    }
  }
  if (form.winRate.trim() !== "") {
    const winRate = Number(form.winRate);
    if (Number.isFinite(winRate)) input.winRate = winRate;
  }
  if (form.risk) input.risk = form.risk;
  return input;
}

export default function ExpertsScreen() {
  const [page, setPage] = useState(1);
  const experts = useAdminExpertTraders(page);
  const create = useCreateExpertTrader();
  const update = useUpdateExpertTrader();
  const remove = useDeleteExpertTrader();
  const [formOpen, setFormOpen] = useState(false);
  const [specializationError, setSpecializationError] = useState(false);
  const [specializationDropdownOpen, setSpecializationDropdownOpen] =
    useState(false);
  const specializationDropdownRef = useRef<HTMLDivElement>(null);
  const [editingExpertId, setEditingExpertId] = useState<string | null>(null);
  const [deletingExpert, setDeletingExpert] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [form, setForm] = useState<ExpertTraderForm>(emptyExpertTraderForm);
  const records = experts.data?.data ?? [];
  const formPending = create.isPending || update.isPending;
  const formError = editingExpertId ? update.error : create.error;

  useEffect(() => {
    if (!specializationDropdownOpen) return;
    function closeOnOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !specializationDropdownRef.current?.contains(event.target)
      ) {
        setSpecializationDropdownOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [specializationDropdownOpen]);

  function openAddForm() {
    create.reset();
    update.reset();
    setEditingExpertId(null);
    setForm(emptyExpertTraderForm());
    setSpecializationError(false);
    setSpecializationDropdownOpen(false);
    setFormOpen(true);
  }

  function openEditForm(row: AdminRow) {
    const trader = records.find((item) => item._id === row.id);
    if (!trader) return;
    create.reset();
    update.reset();
    setEditingExpertId(trader._id);
    setForm(formFromTrader(trader));
    setSpecializationError(false);
    setSpecializationDropdownOpen(false);
    setFormOpen(true);
  }

  function closeForm() {
    if (formPending) return;
    setFormOpen(false);
    setEditingExpertId(null);
    setForm(emptyExpertTraderForm());
    setSpecializationError(false);
    setSpecializationDropdownOpen(false);
  }

  async function submitExpert(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.specialization.length === 0) {
      setSpecializationError(true);
      return;
    }
    try {
      const input = buildExpertTraderInput(form);
      if (editingExpertId) {
        await update.mutateAsync({ id: editingExpertId, ...input });
      } else {
        await create.mutateAsync(input);
      }
      setFormOpen(false);
      setEditingExpertId(null);
      setForm(emptyExpertTraderForm());
      setSpecializationError(false);
      setSpecializationDropdownOpen(false);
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
      description="Review, activate and remove expert trader profiles. Deleted profiles are deactivated and hidden here; choose Inactive in the status filter to restore one."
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
      defaultStatus="Active"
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
            ...buildExpertTraderInput(
              formFromTrader({ ...trader, active: !trader.active }),
            ),
          });
      }}
      deleteActionLabel={(row) =>
        row.status === "Active" ? "Delete" : null
      }
      deleteAction={(row) => {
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
            className="max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-100 px-3 py-2.5">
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
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <form onSubmit={submitExpert} className="grid gap-2 p-3">
              <label className="text-xs font-semibold text-slate-700">
                Name
                <input
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <div className="text-xs font-semibold text-slate-700">
                Specialization
                <div ref={specializationDropdownRef} className="relative mt-1">
                  <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={specializationDropdownOpen}
                    aria-label="Choose specializations"
                    onClick={() =>
                      setSpecializationDropdownOpen((open) => !open)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        setSpecializationDropdownOpen(false);
                      }
                    }}
                    className="flex h-8 w-full items-center justify-between rounded-lg border border-slate-200 px-2.5 text-left text-xs font-normal text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <span className="truncate">
                      {form.specialization.length
                        ? form.specialization.join(", ")
                        : "Choose one or more"}
                    </span>
                    <ChevronDown className="ml-2 h-3.5 w-3.5 shrink-0 text-slate-500" />
                  </button>
                  {specializationDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-36 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg">
                      {[...new Set([...specializations, ...form.specialization])].map(
                        (specialization) => (
                        <label
                          key={specialization}
                          className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-[11px] font-normal text-slate-700 hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={form.specialization.includes(
                              specialization,
                            )}
                            onChange={(event) => {
                              const selected = event.target.checked
                                ? [...form.specialization, specialization]
                                : form.specialization.filter(
                                    (item) => item !== specialization,
                                  );
                              setForm({ ...form, specialization: selected });
                              if (selected.length > 0) {
                                setSpecializationError(false);
                              }
                            }}
                            className="h-3.5 w-3.5 accent-blue-600"
                          />
                          {specialization}
                        </label>
                        ),
                      )}
                    </div>
                  )}
                </div>
                {specializationError && (
                  <span className="mt-1 block text-xs font-normal text-rose-600">
                    Select at least one specialization.
                  </span>
                )}
              </div>
              <label className="text-xs font-semibold text-slate-700">
                Trade style
                <select
                  value={form.tradeStyle}
                  onChange={(event) =>
                    setForm({ ...form, tradeStyle: event.target.value })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Not set</option>
                  {form.tradeStyle &&
                    !tradingStyles.includes(form.tradeStyle) && (
                      <option value={form.tradeStyle}>{form.tradeStyle}</option>
                    )}
                  {tradingStyles.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-700">
                  Percentage change (%)
                  <input
                    type="number"
                    step="any"
                    value={form.percentageChange}
                    onChange={(event) =>
                      setForm({ ...form, percentageChange: event.target.value })
                    }
                    placeholder="18.5"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Risk
                  <select
                    value={form.risk}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        risk: event.target.value as ExpertTraderRisk | "",
                      })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Not set</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>
              </div>
              <label className="text-xs font-semibold text-slate-700">
                Win rate (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={form.winRate}
                  onChange={(event) =>
                    setForm({ ...form, winRate: event.target.value })
                  }
                  placeholder="71"
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                  className="mt-1 min-h-14 w-full rounded-lg border border-slate-200 p-2 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
        <ConfirmDeleteDialog
          title="Delete expert profile?"
          message={`Delete ${deletingExpert.name}? The API deactivates the profile instead of erasing it, so it disappears for users and from this list. You can restore it later from the Inactive filter.`}
          confirmLabel="Delete profile"
          pendingLabel="Deleting…"
          pending={remove.isPending}
          error={remove.error?.message}
          onConfirm={() => void confirmDelete()}
          onClose={closeDeleteDialog}
        />
      )}
    </>
  );
}