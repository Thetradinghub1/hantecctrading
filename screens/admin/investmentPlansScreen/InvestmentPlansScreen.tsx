"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  BadgeCheck,
  CalendarDays,
  LoaderCircle,
  Plus,
  Pencil,
  Trash2,
  X,
  CircleDollarSign,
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

const FOREX_PAIRS = [
  // Major pairs
  "EUR/USD",
  "GBP/USD",
  "USD/JPY",
  "USD/CHF",
  "USD/CAD",
  "AUD/USD",
  "NZD/USD",
  // Popular minor (cross) pairs
  "EUR/GBP",
  "EUR/JPY",
  "EUR/CHF",
  "EUR/AUD",
  "EUR/CAD",
  "EUR/NZD",
  "GBP/JPY",
  "GBP/CHF",
  "GBP/AUD",
  "AUD/JPY",
  "AUD/NZD",
  "CAD/JPY",
  "CHF/JPY",
];

type PlanForm = {
  name: string;
  durationDays: string;
  minUsd: string;
  maxUsd: string;
  market: "FOREX" | "XAU" | "MIXED" | "";
  assets: string;
  ticker: string;
  side: "BUY" | "SELL";
  roiPercent: string;
  isActive: boolean;
};

const emptyForm: PlanForm = {
  name: "",
  durationDays: "",
  minUsd: "",
  maxUsd: "",
  market: "FOREX",
  assets: "",
  ticker: FOREX_PAIRS[0],
  side: "BUY",
  roiPercent: "",
  isActive: true,
};


const CRYPTO_PAIRS = [
  "BTC/USDT",
  "ETH/USDT",
  "BNB/USDT",
  "SOL/USDT",
  "XRP/USDT",
];

const METAL_PAIRS = ["XAU/USD", "XAG/USD"];

const ALL_TICKER_OPTIONS = [
  ...FOREX_PAIRS,
  ...CRYPTO_PAIRS,
  ...METAL_PAIRS,
];

function getTickerOptions() {
  return ALL_TICKER_OPTIONS;
}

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
    durationDays: String(plan.durationDays),
    minUsd: String(plan.minAmountUSD),
    maxUsd: String(plan.maxAmountUSD),
    market: plan.market,
    assets: plan.assets.join(", "),
    ticker: plan.ticker,
    side: plan.side,
    roiPercent: String(plan.roiPercent),
    isActive: plan.isActive,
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
  const [formValidationError, setFormValidationError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [assetMenuOpen, setAssetMenuOpen] = useState(false);
  const assetMenuRef = useRef<HTMLDivElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<InvestmentPlan | null>(null);

  function openCreate() {
    create.reset();
    update.reset();
    setEditingId(null);
    setForm(emptyForm);
    setFormValidationError("");
    setAssetMenuOpen(false);
    setFormOpen(true);
  }

  function openEdit(plan: InvestmentPlan) {
    create.reset();
    update.reset();
    setEditingId(plan._id);
    setForm(toForm(plan));
    setFormValidationError("");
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
      setFormValidationError("Select at least one supported asset.");
      return;
    }
    if (assets.length > MAX_PLAN_ASSETS) {
      setFormValidationError(`Choose no more than ${MAX_PLAN_ASSETS} assets.`);
      return;
    }
    if (
      assets.some((asset) => asset.length > 40) ||
      !form.name.trim() ||
      form.name.trim().length > 120 ||
      !form.ticker.trim() ||
      !form.market
    ) {
      setFormValidationError(
        "Enter a plan name, ticker, market, and valid supported assets.",
      );
      return;
    }
    if (
      !/^\d+(?:\.\d{1,2})?$/.test(form.minUsd.trim()) ||
      !/^\d+(?:\.\d{1,2})?$/.test(form.maxUsd.trim())
    ) {
      setFormValidationError("USD limits can have no more than two decimals.");
      return;
    }
    const minUsd = Number(form.minUsd);
    const maxUsd = Number(form.maxUsd);
    const durationDays = Number(form.durationDays);
    if (
      !Number.isInteger(durationDays) ||
      durationDays < 1 ||
      durationDays > 3650
    ) {
      setFormValidationError("Duration must be a whole number from 1 to 3650.");
      return;
    }
    if (
      !Number.isFinite(minUsd) ||
      !Number.isFinite(maxUsd) ||
      minUsd < 0 ||
      maxUsd < minUsd ||
      maxUsd <= 0 ||
      maxUsd > 1_000_000_000
    ) {
      setFormValidationError(
        "Enter valid USD limits; maximum must be at least minimum and no more than $1,000,000,000.",
      );
      return;
    }
    const roiPercent = Number(form.roiPercent);
    if (
      !/^\d+(?:\.\d{1,2})?$/.test(form.roiPercent.trim()) ||
      !Number.isFinite(roiPercent) ||
      roiPercent < 0 ||
      roiPercent > 10_000
    ) {
      setFormValidationError(
        "ROI must be from 0 to 10,000 with no more than two decimal places.",
      );
      return;
    }
    const input = {
      name: form.name.trim(),
      durationDays,
      minAmountUSD: minUsd,
      maxAmountUSD: maxUsd,
      market: form.market as "FOREX" | "XAU" | "MIXED",
      assets,
      ticker: form.ticker.trim(),
      side: form.side,
      roiPercent,
      isActive: form.isActive,
    };
    try {
      if (editingId) await update.mutateAsync({ id: editingId, ...input });
      else await create.mutateAsync(input);
      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      setFormValidationError("");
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

  function restorePlan(plan: InvestmentPlan) {
    update.reset();
    update.mutate({
      id: plan._id,
      name: plan.name,
        durationDays: plan.durationDays,
      minAmountUSD: plan.minAmountUSD,
      maxAmountUSD: plan.maxAmountUSD,
      market: plan.market,
      assets: plan.assets,
      ticker: plan.ticker,
      side: plan.side,
      roiPercent: plan.roiPercent,
      isActive: true,
    });
  }

  const formError = create.error ?? update.error;
  const formPending = create.isPending || update.isPending;
  const selectedAssets = form.assets
    .split(",")
    .map((asset) => asset.trim())
    .filter(Boolean);
  const assetOptions = [...new Set([...PLAN_ASSETS, ...selectedAssets])];
  const tickerOptions = getTickerOptions();

  useEffect(() => {
    if (!assetMenuOpen) return;
    function closeOnOutsideClick(event: PointerEvent) {
      const target = event.target as Node;
      if (assetMenuOpen && !assetMenuRef.current?.contains(target)) {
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
    setFormValidationError("");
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

      <section className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
        {allPlans.map((plan) => (
          <article
            key={plan._id}
            className={`group overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${
              plan.isActive
                ? "border-slate-200 hover:border-blue-200"
                : "border-slate-300"
            }`}
          >
            <div
              className={`px-4 py-4 text-white ${
                plan.isActive
                  ? "bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900"
                  : "bg-slate-700"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-blue-200">
                    {plan.market}
                  </p>
                  <h2 className="mt-1 truncate text-lg font-bold tracking-tight">
                    {cleanDisplayName(plan.name)}
                  </h2>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    plan.isActive
                      ? "bg-emerald-400/15 text-emerald-100 ring-1 ring-emerald-300/30"
                      : "bg-white/10 text-slate-200 ring-1 ring-white/20"
                  }`}
                >
                  {plan.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-white/15 bg-white/10 px-2 py-1 font-mono text-[10px] font-semibold text-white">
                  {plan.ticker}
                </span>
                <span
                  className={`rounded-md px-2 py-1 text-[9px] font-bold uppercase ${
                    plan.side === "BUY"
                      ? "bg-emerald-400/15 text-emerald-100"
                      : "bg-rose-400/15 text-rose-100"
                  }`}
                >
                  {plan.side}
                </span>
                <span className="text-[10px] font-medium text-blue-100">
                  {plan.roiPercent}% projected yield
                </span>
              </div>
            </div>

            <div className="p-4">
              <p className="line-clamp-2 min-h-10 text-xs leading-5 text-slate-600">
                {plan.assets.join(" · ")}
              </p>

              <dl className="mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
                  <dt className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                    <CalendarDays className="h-3 w-3" />
                    Duration
                  </dt>
                  <dd className="mt-1 text-xs font-bold text-slate-900">
                    {plan.durationDays} days
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
                  <dt className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                    Minimum
                  </dt>
                  <dd className="mt-1 text-xs font-bold text-slate-900">
                    {usd(plan.minAmountUSD * 100)}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
                  <dt className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                    Maximum
                  </dt>
                  <dd className="mt-1 text-xs font-bold text-slate-900">
                    {usd(plan.maxAmountUSD * 100)}
                  </dd>
                </div>
              </dl>

              <div className="mt-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Supported assets
                  </p>
                  <span className="text-[9px] text-slate-400">
                    {plan.assets.length} selected
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {plan.assets.map((asset) => (
                    <span
                      key={asset}
                      className="rounded-lg border border-blue-100 bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-800"
                    >
                      {asset}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 text-[10px] font-medium ${
                    plan.isActive ? "text-emerald-700" : "text-slate-500"
                  }`}
                >
                  <BadgeCheck className="h-4 w-4" />
                  {plan.isActive ? "Available to users" : "Hidden from users"}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(plan)}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 sm:flex-none"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  {!plan.isActive && (
                    <button
                      type="button"
                      disabled={update.isPending}
                      onClick={() => restorePlan(plan)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50 sm:flex-none"
                    >
                      Restore
                    </button>
                  )}
                  {plan.isActive && (
                    <button
                      type="button"
                      onClick={() => {
                        remove.reset();
                        setDeleteTarget(plan);
                      }}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 sm:flex-none"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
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
                  Configure the instrument, plan terms, and supported assets.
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
                Trade side
                <select
                  required
                  value={form.side}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      side: event.target.value as "BUY" | "SELL",
                    })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="BUY">BUY</option>
                  <option value="SELL">SELL</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-700 sm:col-span-2">
                Market
                <select
                  required
                  value={form.market}
                  onChange={(event) => {
                    const market = event.target.value as PlanForm["market"];
                    setForm({ ...form, market });
                  }}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="FOREX">Forex — major &amp; minor pairs</option>
                  <option value="XAU">Precious metals — Gold &amp; Silver</option>
                  <option value="MIXED">Crypto — popular pairs</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-700 sm:col-span-2">
                Trading pair / ticker
                <select
                  required
                  value={form.ticker}
                  onChange={(event) =>
                    setForm({ ...form, ticker: event.target.value })
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="" disabled>
                    Select a trading pair
                  </option>
                  {tickerOptions.map((ticker) => (
                    <option key={ticker} value={ticker}>
                      {ticker}
                    </option>
                  ))}
                </select>
                <span className="mt-1 block text-[10px] font-normal text-slate-400">
                  Forex pairs, 5 popular crypto pairs, Gold (XAU/USD), and Silver (XAG/USD).
                </span>
              </label>
              <label className="block text-xs font-semibold text-slate-700">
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
                  className="mt-1 block h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <div className="relative" ref={assetMenuRef}>
                <p className="block text-xs font-semibold text-slate-700">
                  Supported assets (up to {MAX_PLAN_ASSETS})
                </p>
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={assetMenuOpen}
                  onClick={() => setAssetMenuOpen((open) => !open)}
                  className="mt-1 flex h-8 w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 text-left text-xs font-normal text-slate-700 outline-none hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <span className="min-w-0 truncate whitespace-nowrap">
                    {selectedAssets.length
                      ? `${selectedAssets.length} asset${selectedAssets.length === 1 ? "" : "s"} selected`
                      : "Choose assets"}
                  </span>
                  <span className="shrink-0 text-xs text-slate-400">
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
              </div>
              <label className="text-xs font-semibold text-slate-700">
                Minimum USD
                <input
                  required
                  type="number"
                  min={0}
                  max={1_000_000_000}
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
                  max={1_000_000_000}
                  step="0.01"
                  value={form.maxUsd}
                  onChange={(event) =>
                    setForm({ ...form, maxUsd: event.target.value })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                ROI (%)
                <input
                  required
                  type="number"
                  min={0}
                  max={10_000}
                  step="0.01"
                  value={form.roiPercent}
                  onChange={(event) =>
                    setForm({ ...form, roiPercent: event.target.value })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              {formValidationError && (
                <p
                  role="alert"
                  className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700 sm:col-span-2"
                >
                  {formValidationError}
                </p>
              )}
              <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm({ ...form, isActive: event.target.checked })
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
          message="This deactivates the plan so users cannot start new investments. It remains visible here and can be restored."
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