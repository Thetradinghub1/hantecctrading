"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  BadgeCheck,
  CalendarDays,
  CircleDollarSign,
  LoaderCircle,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import {
  useAdminInvestmentPlans,
  useCreateInvestmentPlan,
  useDeleteInvestmentPlan,
  useUpdateInvestmentPlan,
} from "@/features/investment-plans/hooks";
import type { InvestmentPlan } from "@/features/investment-plans/types";
import { cleanDisplayName } from "@/shared/utils/display";
import ConfirmDeleteDialog from "@/shared/ui/ConfirmDeleteDialog";

type PlanForm = {
  name: string;
  description: string;
  durationDays: string;
  minUsd: string;
  maxUsd: string;
  market: string;
  assets: string;
  active: boolean;
};

const emptyForm: PlanForm = {
  name: "",
  description: "",
  durationDays: "",
  minUsd: "",
  maxUsd: "",
  market: "",
  assets: "",
  active: true,
};

const PLAN_ASSETS = [
  "BTC",
  "ETH",
  "USDT",
  "USDC",
  "BNB",
  "SOL",
  "XRP",
  "DOGE",
  "ADA",
  "TRX",
  "TON",
  "AVAX",
  "LINK",
  "DOT",
  "LTC",
  "BCH",
  "XLM",
  "DAI",
  "SHIB",
  "UNI",
];

// The API rejects plans with more than 10 assets.
const MAX_PLAN_ASSETS = 10;

function toForm(plan: InvestmentPlan): PlanForm {
  return {
    name: cleanDisplayName(plan.name),
    description: plan.description,
    durationDays: String(plan.durationDays),
    minUsd: String(plan.minUsdCents / 100),
    maxUsd: String(plan.maxUsdCents / 100),
    market: plan.market,
    assets: plan.assets.join(", "),
    active: plan.active,
  };
}

function usd(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export default function InvestmentPlansScreen() {
  const [page, setPage] = useState(1);
  const plans = useAdminInvestmentPlans(page);
  const create = useCreateInvestmentPlan();
  const update = useUpdateInvestmentPlan();
  const remove = useDeleteInvestmentPlan();
  const [form, setForm] = useState<PlanForm>(emptyForm);
  const [assetSelectionError, setAssetSelectionError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [assetMenuOpen, setAssetMenuOpen] = useState(false);
  const assetMenuRef = useRef<HTMLDivElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<InvestmentPlan | null>(null);
  const [showInactive, setShowInactive] = useState(false);

  function openCreate() {
    create.reset();
    update.reset();
    setEditingId(null);
    setForm(emptyForm);
    setAssetSelectionError("");
    setAssetMenuOpen(false);
    setFormOpen(true);
  }

  function openEdit(plan: InvestmentPlan) {
    create.reset();
    update.reset();
    setEditingId(plan._id);
    setForm(toForm(plan));
    setAssetSelectionError("");
    setAssetMenuOpen(false);
    setFormOpen(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const assets = form.assets
      .split(",")
      .map((asset) => asset.trim())
      .filter(Boolean);
    if (assets.length === 0) {
      setAssetSelectionError("Select at least one supported asset.");
      return;
    }
    const input = {
      name: form.name.trim(),
      description: form.description.trim(),
      durationDays: Number(form.durationDays),
      minUsdCents: Math.round(Number(form.minUsd) * 100),
      maxUsdCents: Math.round(Number(form.maxUsd) * 100),
      market: form.market.trim(),
      assets,
      active: form.active,
    };
    try {
      if (editingId) await update.mutateAsync({ id: editingId, ...input });
      else await create.mutateAsync(input);
      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      setAssetSelectionError("");
    } catch {
      // Keep the modal open and show the API error.
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await remove.mutateAsync(deleteTarget._id);
      setDeleteTarget(null);
    } catch {
      // Keep the modal open and show the API error.
    }
  }

  const allPlans = plans.data?.data ?? [];
  const inactiveCount = allPlans.filter((plan) => !plan.active).length;
  const visiblePlans = showInactive
    ? allPlans
    : allPlans.filter((plan) => plan.active);

  function restorePlan(plan: InvestmentPlan) {
    update.reset();
    update.mutate({
      id: plan._id,
      name: plan.name,
      description: plan.description,
      durationDays: plan.durationDays,
      minUsdCents: plan.minUsdCents,
      maxUsdCents: plan.maxUsdCents,
      market: plan.market,
      assets: plan.assets,
      active: true,
    });
  }

  const formError = create.error ?? update.error;
  const formPending = create.isPending || update.isPending;
  const selectedAssets = form.assets
    .split(",")
    .map((asset) => asset.trim())
    .filter(Boolean);
  const assetOptions = [...new Set([...PLAN_ASSETS, ...selectedAssets])];

  useEffect(() => {
    if (!assetMenuOpen) return;
    function closeOnOutsideClick(event: PointerEvent) {
      if (!assetMenuRef.current?.contains(event.target as Node)) {
        setAssetMenuOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [assetMenuOpen]);

  function toggleAsset(asset: string) {
    const selected = new Set(selectedAssets);
    if (selected.has(asset)) selected.delete(asset);
    else if (selected.size < MAX_PLAN_ASSETS) selected.add(asset);
    setForm({ ...form, assets: Array.from(selected).join(", ") });
    setAssetSelectionError("");
  }

  return (
    <main className="space-y-5 pb-8">
      <header className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-white to-blue-50 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-700">
            Admin workspace / configuration
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">
            Investment plans
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Create and manage the plans available to your users.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <Plus className="h-3.5 w-3.5" />
          Add investment plan
        </button>
      </header>

      {plans.error && (
        <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
          {plans.error.message}
        </p>
      )}
      {!formOpen && update.error && (
        <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
          {update.error.message}
        </p>
      )}
      {!plans.isPending && allPlans.length > 0 && (
        <label className="flex w-fit items-center gap-2 text-xs font-medium text-slate-600">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(event) => setShowInactive(event.target.checked)}
            className="h-3.5 w-3.5 accent-blue-600"
          />
          Show inactive plans ({inactiveCount})
        </label>
      )}
      {plans.isPending && (
        <div
          role="status"
          aria-label="Loading investment plans"
          className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3"
        >
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="animate-pulse rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="h-2.5 w-20 rounded-full bg-slate-200" />
              <div className="mt-3 h-5 w-2/3 rounded-full bg-slate-200" />
              <div className="mt-3 h-3 w-full rounded-full bg-slate-100" />
              <div className="mt-2 h-3 w-4/5 rounded-full bg-slate-100" />
              <div className="mt-5 h-16 rounded-lg bg-slate-100" />
              <div className="mt-4 flex gap-2">
                <div className="h-6 w-12 rounded-md bg-slate-100" />
                <div className="h-6 w-16 rounded-md bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!plans.isPending && !plans.error && !plans.data?.data.length && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <CircleDollarSign className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No investment plans yet
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Add a plan to make it available to users in the investment area.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add first plan
          </button>
        </div>
      )}

      {!plans.isPending &&
        allPlans.length > 0 &&
        visiblePlans.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-500">
            No active plans on this page. Turn on “Show inactive plans” to
            restore a deleted one.
          </p>
        )}

      <section className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {visiblePlans.map((plan) => (
          <article
            key={plan._id}
            className={`group overflow-hidden rounded-xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${plan.active ? "border-slate-200" : "border-slate-200 opacity-80"}`}
          >
            <div
              className={`h-1.5 ${plan.active ? "bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400" : "bg-slate-300"}`}
            />
            <div className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    {plan.market}
                  </p>
                  <h2 className="mt-1.5 truncate text-lg font-bold text-slate-950">
                    {cleanDisplayName(plan.name)}
                  </h2>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${plan.active ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${plan.active ? "bg-emerald-500" : "bg-slate-400"}`}
                  />
                  {plan.active ? "Active" : "Inactive"}
                </span>
              </div>

              <p className="mt-2 line-clamp-2 min-h-9 text-[13px] leading-[18px] text-slate-600">
                {plan.description}
              </p>

              <div className="mt-3 grid grid-cols-3 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/80 py-2.5">
                <div className="px-3">
                  <p className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                    <CalendarDays className="h-3.5 w-3.5" /> Duration
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {plan.durationDays} days
                  </p>
                </div>
                <div className="px-3">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                    Minimum
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {usd(plan.minUsdCents)}
                  </p>
                </div>
                <div className="px-3">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                    Maximum
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {usd(plan.maxUsdCents)}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  Supported assets
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {plan.assets.map((asset) => (
                    <span
                      key={asset}
                      className="rounded-md bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700"
                    >
                      {asset}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                  <BadgeCheck className="h-4 w-4 text-slate-400" />
                  {plan.active ? "Available to users" : "Not available to users"}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(plan)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  {!plan.active && (
                    <button
                      type="button"
                      disabled={update.isPending}
                      onClick={() => restorePlan(plan)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-200 px-3 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
                    >
                      Restore
                    </button>
                  )}
                  {plan.active && (
                    <button
                      type="button"
                      onClick={() => {
                        remove.reset();
                        setDeleteTarget(plan);
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      {plans.data?.pagination && plans.data.pagination.totalPages > 1 && (
        <footer className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">
            Page {plans.data.pagination.page} of {plans.data.pagination.totalPages}
            <span className="mx-2 text-slate-300">·</span>
            {plans.data.pagination.total} plans
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!plans.data.pagination.hasPreviousPage}
              onClick={() => setPage((current) => current - 1)}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!plans.data.pagination.hasNextPage}
              onClick={() => setPage((current) => current + 1)}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </footer>
      )}

      {formOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !formPending) {
              setFormOpen(false);
              setEditingId(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="plan-form-title"
            className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-100 px-3 py-2.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">
                  Plan settings
                </p>
                <h2
                  id="plan-form-title"
                  className="mt-1 text-lg font-bold text-slate-950"
                >
                  {editingId ? "Edit investment plan" : "Add investment plan"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Set the terms and assets users can choose.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close plan form"
                disabled={formPending}
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submit} className="grid gap-2 p-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-700">
                Plan name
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
              <label className="text-xs font-semibold text-slate-700">
                Market
                <input
                  required
                  maxLength={120}
                  value={form.market}
                  onChange={(event) =>
                    setForm({ ...form, market: event.target.value })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700 sm:col-span-2">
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
              <label className="text-xs font-semibold text-slate-700">
                Duration (days)
                <input
                  required
                  type="number"
                  min={1}
                  max={3650}
                  value={form.durationDays}
                  onChange={(event) =>
                    setForm({ ...form, durationDays: event.target.value })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <div className="relative" ref={assetMenuRef}>
                <label className="text-xs font-semibold text-slate-700">
                  Supported assets (up to {MAX_PLAN_ASSETS})
                </label>
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={assetMenuOpen}
                  onClick={() => setAssetMenuOpen((open) => !open)}
                  className="mt-1 flex h-8 w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 text-left text-xs font-normal text-slate-700 outline-none hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <span>
                    {selectedAssets.length
                      ? `${selectedAssets.length} asset${selectedAssets.length === 1 ? "" : "s"} selected`
                      : "Choose supported assets"}
                  </span>
                  <span className="text-xs text-slate-400">
                    {assetMenuOpen ? "Close" : "Select"}
                  </span>
                </button>
                {assetMenuOpen && (
                  <div
                    role="group"
                    aria-label="Supported assets"
                    className="absolute inset-x-0 top-full z-20 mt-1 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
                  >
                    <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Most popular
                    </p>
                    {assetOptions.map((asset, index) => (
                      <label
                        key={asset}
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-slate-700 hover:bg-blue-50"
                      >
                        <input
                          type="checkbox"
                          checked={selectedAssets.includes(asset)}
                          disabled={
                            !selectedAssets.includes(asset) &&
                            selectedAssets.length >= MAX_PLAN_ASSETS
                          }
                          onChange={() => toggleAsset(asset)}
                          className="h-3.5 w-3.5 accent-blue-600"
                        />
                        <span className="font-medium">{asset}</span>
                        {index < 5 && (
                          <span className="ml-auto text-[9px] text-slate-400">
                            Popular
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                )}
                {selectedAssets.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {selectedAssets.slice(0, 6).map((asset) => (
                      <span
                        key={asset}
                        className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700"
                      >
                        {asset}
                      </span>
                    ))}
                    {selectedAssets.length > 6 && (
                      <span className="px-1 py-0.5 text-[10px] text-slate-500">
                        +{selectedAssets.length - 6} more
                      </span>
                    )}
                  </div>
                )}
                {assetSelectionError && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {assetSelectionError}
                  </p>
                )}
              </div>
              <label className="text-xs font-semibold text-slate-700">
                Minimum USD
                <input
                  required
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.minUsd}
                  onChange={(event) =>
                    setForm({ ...form, minUsd: event.target.value })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Maximum USD
                <input
                  required
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={form.maxUsd}
                  onChange={(event) =>
                    setForm({ ...form, maxUsd: event.target.value })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) =>
                    setForm({ ...form, active: event.target.checked })
                  }
                  className="h-4 w-4 accent-blue-600"
                />
                Available to users
              </label>
              {formError && (
                <p
                  role="alert"
                  className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700 sm:col-span-2"
                >
                  {formError.message}
                </p>
              )}
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-3 sm:col-span-2">
                <button
                  type="button"
                  disabled={formPending}
                  onClick={() => {
                    setFormOpen(false);
                    setEditingId(null);
                  }}
                  className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={formPending}
                  className="inline-flex h-10 min-w-36 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {formPending && (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  )}
                  {formPending
                    ? editingId
                      ? "Saving…"
                      : "Creating…"
                    : editingId
                      ? "Save changes"
                      : "Create plan"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteDialog
          title={`Delete ${cleanDisplayName(deleteTarget.name)}?`}
          message="This deactivates the plan so users cannot start new investments. The plan is hidden from this list, and you can restore it with “Show inactive plans”."
          confirmLabel="Delete plan"
          pendingLabel="Deleting…"
          pending={remove.isPending}
          error={remove.error?.message}
          onConfirm={() => void confirmDelete()}
          onClose={() => {
            setDeleteTarget(null);
            remove.reset();
          }}
        />
      )}
    </main>
  );
}