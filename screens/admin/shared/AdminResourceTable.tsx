"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { DollarSign, Eye, Pencil, Search, Trash2, X } from "lucide-react";
import type { ReactNode } from "react";
import type { AdminRow } from "../adminScreen/adminData";
import type { Pagination } from "@/shared/types/api";

type Column = { key: keyof AdminRow; label: string };
const usdFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function cellText(row: AdminRow, key: keyof AdminRow) {
  if (key === "amount") {
    if (row.amount === null) return "—";
    if (row.amountDisplay) return row.amountDisplay;
    if (typeof row.amount === "number" && Number.isFinite(row.amount)) {
      return usdFormat.format(row.amount);
    }
    return "USD amount unavailable";
  }
  return String(row[key] ?? "—");
}

function statusClass(status: string) {
  const value = status.toLowerCase();
  if (["active", "approved", "completed"].includes(value)) {
    return "bg-emerald-50 text-emerald-700";
  }
  if (["inactive", "draft"].includes(value)) return "bg-slate-100 text-slate-600";
  if (["rejected", "suspended"].includes(value)) return "bg-rose-50 text-rose-700";
  return "bg-blue-50 text-blue-700";
}

type Props = {
  title: string;
  description: string;
  resource: string;
  rows: AdminRow[];
  columns: Column[];
  /**
   * When provided, each row gets an eye button that opens a modal listing
   * these fields. Use it to keep `columns` short and show the rest on demand.
   */
  detailColumns?: Column[];
  detailTitle?: (row: AdminRow) => string;
  headerAction?: ReactNode;
  statuses?: string[];
  /** Status the filter starts on, e.g. "Active" to hide deactivated rows. */
  defaultStatus?: string;
  types?: string[];
  addLabel?: string;
  loading?: boolean;
  error?: string;
  actionLabel?: (row: AdminRow) => string | null;
  onAction?: (row: AdminRow) => void;
  editAction?: (row: AdminRow) => void;
  editActionLabel?: (row: AdminRow) => string | null;
  deleteAction?: (row: AdminRow) => void;
  deleteActionLabel?: (row: AdminRow) => string | null;
  deleteBeforeEdit?: boolean;
  secondaryActionLabel?: (row: AdminRow) => string | null;
  onSecondaryAction?: (row: AdminRow) => void;
  balanceActionLabel?: (row: AdminRow) => string | null;
  onBalanceAction?: (row: AdminRow) => void;
  actionsDisabled?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
};

export default function AdminResourceTable({
  title,
  description,
  resource,
  rows,
  columns,
  detailColumns,
  detailTitle,
  headerAction,
  statuses = [],
  defaultStatus = "all",
  types = [],
  loading = false,
  error,
  actionLabel,
  onAction,
  editAction,
  editActionLabel,
  deleteAction,
  deleteActionLabel,
  deleteBeforeEdit = false,
  secondaryActionLabel,
  onSecondaryAction,
  balanceActionLabel,
  onBalanceAction,
  actionsDisabled = false,
  pagination,
  onPageChange,
}: Props) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(defaultStatus);
  const [type, setType] = useState("all");
  const [viewing, setViewing] = useState<AdminRow | null>(null);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesQuery =
        !query ||
        Object.values(row).some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
        );
      return (
        matchesQuery &&
        (status === "all" || row.status === status) &&
        (type === "all" || row.type === type)
      );
    });
  }, [rows, search, status, type]);

  const hasActions = Boolean(
    detailColumns ||
      actionLabel ||
      secondaryActionLabel ||
      editAction ||
      deleteAction ||
      balanceActionLabel,
  );

  useEffect(() => {
    if (!viewing) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setViewing(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewing]);

  function renderDeleteButton(row: AdminRow) {
    if (!deleteAction || (deleteActionLabel && !deleteActionLabel(row))) {
      return null;
    }
    return (
      <button
        type="button"
        disabled={actionsDisabled}
        onClick={(event) => {
          event.stopPropagation();
          deleteAction(row);
        }}
        aria-label={`${deleteActionLabel?.(row) ?? "Delete"} ${row.name ?? resource}`}
        title={deleteActionLabel?.(row) ?? "Delete"}
        className="rounded-md border border-rose-200 bg-rose-50 p-1.5 text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
      >
        <Trash2 size={14} aria-hidden="true" />
      </button>
    );
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 px-5 py-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.16em] text-blue-700">
            Admin workspace / {resource}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
        {headerAction}
      </header>
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Search {resource}</span>
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={`Search ${resource}…`}
            className="h-9 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-xs"
          />
        </label>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs"
        >
          <option value="all">All statuses</option>
          {statuses.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        {types.length > 0 && (
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs"
          >
            <option value="all">All types</option>
            {types.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        )}
        <span className="text-xs text-slate-500">
          {filtered.length} records
        </span>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
        >
          {error}
        </p>
      )}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table
          className={`w-full text-left text-xs ${detailColumns ? "min-w-[640px]" : "min-w-[1180px]"}`}
        >
          <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="whitespace-nowrap px-4 py-3 font-semibold"
                >
                  {column.label}
                </th>
              ))}
              <th className="px-4 py-3 font-semibold">Status</th>
              {hasActions && (
                <th className="w-40 whitespace-nowrap px-4 py-3 text-right font-semibold">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading
              ? Array.from({ length: 4 }, (_, index) => (
                  <tr key={`skeleton-${index}`}>
                    {Array.from(
                      { length: columns.length + 1 + (hasActions ? 1 : 0) },
                      (_, cellIndex) => (
                        <td key={cellIndex} className="px-4 py-4">
                          <div
                            className={`h-3 animate-pulse rounded-full bg-slate-100 ${cellIndex % 3 === 0 ? "w-28" : "w-20"}`}
                          />
                        </td>
                      ),
                    )}
                  </tr>
                ))
              : filtered.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-blue-50/40"
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        title={String(row[column.key] ?? "")}
                        className={`max-w-[190px] px-4 py-3 align-middle text-slate-700 ${["id", "name", "accountName", "detail"].includes(column.key) ? "truncate whitespace-nowrap" : "whitespace-nowrap"} ${column.key === "amount" ? "font-bold text-slate-950" : ""}`}
                      >
                        {cellText(row, column.key)}
                      </td>
                    ))}
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass(row.status)}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    {hasActions && (
                      <td className="whitespace-nowrap px-4 py-3 text-right align-middle">
                        <div className="flex justify-end gap-1.5">
                          {detailColumns && (
                            <button
                              type="button"
                              onClick={() => setViewing(row)}
                              aria-label={`View details for ${row.name ?? resource}`}
                              title="View details"
                              className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-100"
                            >
                              <Eye size={14} aria-hidden="true" />
                            </button>
                          )}
                          {actionLabel?.(row) && (
                            <button
                              type="button"
                              disabled={actionsDisabled}
                              onClick={() => onAction?.(row)}
                              className={`rounded-md border px-2.5 py-1.5 text-[10px] font-semibold disabled:opacity-50 ${["close", "deactivate", "suspend", "reject", "delete"].includes(actionLabel(row)?.toLowerCase() ?? "") ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100" : actionLabel(row)?.toLowerCase() === "activate" ? "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100" : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}
                            >
                              {actionLabel(row)}
                            </button>
                          )}
                          {deleteBeforeEdit && renderDeleteButton(row)}
                          {editAction &&
                            (!editActionLabel || editActionLabel(row)) && (
                              <button
                                type="button"
                                disabled={actionsDisabled}
                                onClick={() => editAction(row)}
                                aria-label={`${editActionLabel?.(row) ?? "Edit"} ${row.name ?? resource}`}
                                title={editActionLabel?.(row) ?? "Edit"}
                                className="rounded-md border border-blue-200 bg-blue-50 p-1.5 text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                              >
                                <Pencil size={14} aria-hidden="true" />
                              </button>
                            )}
                          {balanceActionLabel?.(row) && (
                            <button
                              type="button"
                              disabled={actionsDisabled}
                              onClick={() => onBalanceAction?.(row)}
                              aria-label={`${balanceActionLabel(row)} ${row.name ?? resource}`}
                              title={balanceActionLabel(row) ?? "Edit balance"}
                              className="rounded-md border border-blue-200 bg-blue-50 p-1.5 text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                            >
                              <DollarSign size={14} aria-hidden="true" />
                            </button>
                          )}
                          {!deleteBeforeEdit && renderDeleteButton(row)}
                          {secondaryActionLabel?.(row) && (
                            <button
                              type="button"
                              disabled={actionsDisabled}
                              onClick={() => onSecondaryAction?.(row)}
                              className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[10px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                            >
                              {secondaryActionLabel(row)}
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
            {!loading && filtered.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + 1 + (hasActions ? 1 : 0)}
                  className="px-4 py-12 text-center text-sm text-slate-500"
                >
                  No {resource} found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pagination && (
        <footer className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">
            Page {pagination.page} of {pagination.totalPages} ·{" "}
            {pagination.total} records
          </p>
          <div className="flex gap-2">
            <button
              disabled={!pagination.hasPreviousPage}
              onClick={() => onPageChange?.(pagination.page - 1)}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={!pagination.hasNextPage}
              onClick={() => onPageChange?.(pagination.page + 1)}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </footer>
      )}
      {viewing &&
        detailColumns &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setViewing(null);
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="row-details-title"
              className="flex max-h-[85dvh] w-full max-w-lg flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[.14em] text-blue-700">
                    {resource}
                  </p>
                  <h2
                    id="row-details-title"
                    className="mt-0.5 truncate text-base font-semibold text-slate-900"
                  >
                    {detailTitle?.(viewing) ?? viewing.name ?? "Details"}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close details"
                  onClick={() => setViewing(null)}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100"
                >
                  <X size={16} />
                </button>
              </div>
              <dl className="grid gap-px overflow-y-auto bg-slate-100 sm:grid-cols-2">
                {detailColumns.map((column) => (
                  <div key={column.key} className="bg-white px-4 py-3">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {column.label}
                    </dt>
                    <dd
                      className={`mt-1 break-words text-xs text-slate-900 ${column.key === "amount" ? "font-bold" : ""}`}
                    >
                      {cellText(viewing, column.key)}
                    </dd>
                  </div>
                ))}
                <div className="bg-white px-4 py-3">
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </dt>
                  <dd className="mt-1">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass(viewing.status)}`}
                    >
                      {viewing.status}
                    </span>
                  </dd>
                </div>
              </dl>
              <div className="flex justify-end border-t border-slate-100 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setViewing(null)}
                  className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </section>
          </div>,
          document.body,
        )}
    </section>
  );
}