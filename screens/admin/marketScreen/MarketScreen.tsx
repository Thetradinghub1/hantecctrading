"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Pencil, RefreshCw, Save, X } from "lucide-react";
import { MARKET_CATEGORIES, type MarketCategory } from "@/features/market/category-types";
import { useCategoryMarketPrices, useUpdateCategoryMarketPrice } from "@/features/market/category-hooks";

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 });
const moneyFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 });

export default function MarketScreen() {
  const prices = useCategoryMarketPrices();
  const update = useUpdateCategoryMarketPrice();
  const [editing, setEditing] = useState<MarketCategory | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  function startEdit(category: MarketCategory, currentPrice: number) {
    update.reset();
    setError("");
    setEditing(category);
    setDraft(String(currentPrice));
  }

  function cancelEdit() {
    setEditing(null);
    setDraft("");
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const value = Number(draft);
    if (!draft.trim() || !Number.isFinite(value) || value <= 0) {
      setError("Enter a valid price greater than zero.");
      return;
    }
    setError("");
    try {
      await update.mutateAsync({ category: editing, price: value });
      cancelEdit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update this price.");
    }
  }

  const rows = prices.data ?? [];
  const byCategory = new Map(rows.map((row) => [row.category, row]));

  return (
    <main className="space-y-5 pb-8">
      <header className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-white to-blue-50 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-700">Admin workspace / configuration</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">Market prices</h1>
          <p className="mt-1.5 text-sm text-slate-600">Manage the prices used by investment plans and open investments. Changes apply to the selected category.</p>
        </div>
        <button type="button" onClick={() => prices.refetch()} disabled={prices.isFetching} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60">
          <RefreshCw size={14} className={prices.isFetching ? "animate-spin" : ""} /> Refresh prices
        </button>
      </header>

      <div className="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs text-blue-900">
        Prices are stored by category. Editing a price automatically calculates its change from the previous price. CoinGecko market snapshot data is separate and is not affected here.
      </div>

      {prices.error && <p role="alert" className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">{prices.error.message}</p>}
      {update.error && !editing && <p role="alert" className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">{update.error.message}</p>}

      {prices.isPending ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-16 text-sm text-slate-500"><LoaderCircle size={17} className="animate-spin" /> Loading category prices…</div>
      ) : (
        <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3" aria-label="Category prices">
          {MARKET_CATEGORIES.map((category) => {
            const item = byCategory.get(category);
            const isEditing = editing === category;
            const change = item?.change ?? 0;
            return (
              <article key={category} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Market category</p>
                    <h2 className="mt-1 text-base font-bold text-slate-950">{category}</h2>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">Admin price</span>
                </div>
                {item ? (
                  <>
                    <p className="mt-4 text-2xl font-bold tabular-nums text-slate-950">{moneyFormat.format(item.price)}</p>
                    <p className={`mt-1 text-xs font-semibold tabular-nums ${change > 0 ? "text-emerald-600" : change < 0 ? "text-rose-600" : "text-slate-500"}`}>{change > 0 ? "+" : ""}{numberFormat.format(change)} <span className="font-normal text-slate-400">change from previous price</span></p>
                    <p className="mt-2 text-[10px] text-slate-400">Updated {item.updatedAt ? new Date(item.updatedAt).toLocaleString() : "—"}</p>
                  </>
                ) : (
                  <p className="mt-4 text-sm text-rose-600">Price not returned by the API.</p>
                )}

                {isEditing ? (
                  <form onSubmit={submit} className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    <label htmlFor={`price-${category}`} className="block text-xs font-semibold text-slate-700">New price</label>
                    <input id={`price-${category}`} type="number" min="0.00000001" step="any" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                    {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
                    <div className="flex gap-2">
                      <button type="submit" disabled={update.isPending} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{update.isPending ? <LoaderCircle size={14} className="animate-spin" /> : <Save size={14} />} Save price</button>
                      <button type="button" onClick={cancelEdit} disabled={update.isPending} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"><X size={14} /> Cancel</button>
                    </div>
                  </form>
                ) : (
                  <button type="button" onClick={() => item && startEdit(category, item.price)} disabled={!item || update.isPending} className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"><Pencil size={14} /> Edit price</button>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
