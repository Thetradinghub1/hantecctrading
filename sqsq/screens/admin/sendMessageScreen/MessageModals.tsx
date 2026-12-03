"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Check, LoaderCircle, Mail, Search, Send, Users, X } from "lucide-react";

/* -------------------------------------------------------------------------- */
/* Shared shell: backdrop, portal, Escape to close, entrance animation        */
/* -------------------------------------------------------------------------- */

function ModalShell({
  open,
  onClose,
  locked = false,
  labelledBy,
  children,
}: {
  open: boolean;
  onClose: () => void;
  /** When true the modal can't be dismissed (e.g. while sending). */
  locked?: boolean;
  labelledBy: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !locked) onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, locked, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="sm-backdrop fixed inset-0 z-[60] grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !locked) onClose();
      }}
    >
      <style>{`
        @keyframes sm-fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes sm-pop {
          from { opacity: 0; transform: translateY(14px) scale(.95) }
          to { opacity: 1; transform: none }
        }
        @keyframes sm-draw { to { stroke-dashoffset: 0 } }
        @keyframes sm-ring {
          0% { transform: scale(.7); opacity: .55 }
          100% { transform: scale(1.9); opacity: 0 }
        }
        @keyframes sm-fly {
          0% { transform: translate(-6px, 6px) scale(.8); opacity: 0 }
          60% { transform: translate(2px, -2px) scale(1.05); opacity: 1 }
          100% { transform: none; opacity: 1 }
        }
        .sm-backdrop { animation: sm-fade .18s ease-out both }
        .sm-card { animation: sm-pop .26s cubic-bezier(.2,.9,.3,1.2) both }
        .sm-check { stroke-dasharray: 48; stroke-dashoffset: 48; animation: sm-draw .5s .25s ease-out forwards }
        .sm-ring { animation: sm-ring 1.4s .2s ease-out infinite }
        .sm-fly { animation: sm-fly .5s ease-out both }
        @media (prefers-reduced-motion: reduce) {
          .sm-backdrop, .sm-card, .sm-ring, .sm-fly { animation: none }
          .sm-check { animation: none; stroke-dashoffset: 0 }
        }
      `}</style>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="sm-card relative w-full max-w-md overflow-hidden rounded-3xl border border-white/60 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)]"
      >
        {children}
      </section>
    </div>,
    document.body,
  );
}

/* -------------------------------------------------------------------------- */
/* Confirm before sending                                                     */
/* -------------------------------------------------------------------------- */

export function ConfirmSendModal({
  open,
  allUsers,
  recipientNames,
  subject,
  message,
  sender,
  pending,
  error,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  allUsers: boolean;
  recipientNames: string[];
  subject: string;
  message: string;
  sender: string;
  pending: boolean;
  error?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const shown = recipientNames.slice(0, 4);
  const extra = recipientNames.length - shown.length;

  return (
    <ModalShell
      open={open}
      onClose={onCancel}
      locked={pending}
      labelledBy="confirm-send-title"
    >
      {/* Header */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-600 px-6 pb-12 pt-6 text-white">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-1.5 text-white/70 transition hover:bg-white/15 hover:text-white disabled:opacity-40"
        >
          <X size={18} />
        </button>
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
          <Mail size={22} />
        </span>
        <h2 id="confirm-send-title" className="mt-4 text-xl font-semibold">
          Ready to send?
        </h2>
        <p className="mt-1 text-sm text-blue-100">
          Take a last look before this goes out.
        </p>
      </div>

      {/* Body */}
      <div className="-mt-6 space-y-3 rounded-t-3xl bg-white px-6 pb-2 pt-5">
        <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600">
            <Users size={16} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              To
            </p>
            {allUsers ? (
              <p className="text-sm font-semibold text-slate-900">
                Everyone{" "}
                <span className="font-normal text-slate-500">
                  (all active users)
                </span>
              </p>
            ) : (
              <>
                <p className="text-sm font-semibold text-slate-900">
                  {recipientNames.length} user
                  {recipientNames.length === 1 ? "" : "s"}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {shown.map((name) => (
                    <span
                      key={name}
                      className="max-w-[9rem] truncate rounded-full bg-white px-2 py-0.5 text-[11px] text-slate-600 ring-1 ring-slate-200"
                    >
                      {name}
                    </span>
                  ))}
                  {extra > 0 && (
                    <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                      +{extra} more
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Subject
          </p>
          <p className="mt-0.5 break-words text-sm font-semibold text-slate-900">
            {subject}
          </p>
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Message
          </p>
          <p className="mt-0.5 line-clamp-4 whitespace-pre-line break-words text-sm text-slate-600">
            {message}
          </p>
        </div>

        <p className="text-center text-xs text-slate-500">
          Sending as <span className="font-medium text-slate-700">{sender}</span>
        </p>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
          >
            {error}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 px-6 pb-6 pt-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="h-11 flex-1 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className="inline-flex h-11 flex-[1.4] items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 disabled:opacity-70"
        >
          {pending ? (
            <>
              <LoaderCircle size={16} className="animate-spin" /> Sending…
            </>
          ) : (
            <>
              <Send size={16} /> Send now
            </>
          )}
        </button>
      </div>
    </ModalShell>
  );
}



/* -------------------------------------------------------------------------- */
/* Recipient picker: users are only displayed after the admin opens it         */
/* -------------------------------------------------------------------------- */

export type RecipientUser = {
  _id: string;
  fullName: string;
  email: string;
};

export function RecipientPickerModal({
  open,
  users,
  loading,
  error,
  search,
  onSearchChange,
  selected,
  onToggle,
  onTogglePage,
  allOnPageSelected,
  page,
  totalPages,
  hasPreviousPage,
  hasNextPage,
  onPreviousPage,
  onNextPage,
  onClose,
  onDone,
}: {
  open: boolean;
  users: RecipientUser[];
  loading: boolean;
  error?: string;
  search: string;
  onSearchChange: (value: string) => void;
  selected: Record<string, string>;
  onToggle: (id: string, name: string) => void;
  onTogglePage: () => void;
  allOnPageSelected: boolean;
  page: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  onPreviousPage: () => void;
  onNextPage: () => void;
  onClose: () => void;
  onDone: () => void;
}) {
  const selectedCount = Object.keys(selected).length;

  return (
    <ModalShell open={open} onClose={onClose} labelledBy="recipient-picker-title">
      <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h2 id="recipient-picker-title" className="text-lg font-semibold text-slate-900">
            Select recipients
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Choose the users who should receive this email.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close recipient selection"
          className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={18} />
        </button>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-800">
            {selectedCount} selected
          </span>
          {selectedCount > 0 && (
            <button
              type="button"
              onClick={() => Object.keys(selected).forEach((id) => onToggle(id, selected[id]))}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Clear selection
            </button>
          )}
        </div>

        <div className="relative mt-3">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search users by name or email"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}

        <div className="mt-3 max-h-[min(48vh,420px)] overflow-y-auto rounded-xl border border-slate-200">
          <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500">
            <input
              type="checkbox"
              aria-label="Select all users on this page"
              checked={allOnPageSelected}
              onChange={onTogglePage}
              disabled={loading || users.length === 0}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Select all on this page
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-500">
              <LoaderCircle size={17} className="animate-spin" /> Loading users…
            </div>
          ) : users.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500">
              No users found. Try another search.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {users.map((user) => {
                const checked = Boolean(selected[user._id]);
                return (
                  <button
                    key={user._id}
                    type="button"
                    onClick={() => onToggle(user._id, user.fullName)}
                    className={`flex w-full items-center gap-3 px-3 py-3 text-left transition hover:bg-slate-50 ${
                      checked ? "bg-blue-50/70" : "bg-white"
                    }`}
                  >
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      checked ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white"
                    }`}>
                      {checked && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium text-slate-900">{user.fullName}</span>
                      <span className="truncate text-xs text-slate-500">{user.email}</span>
                    </span>
                    {checked && <span className="text-[10px] font-semibold uppercase tracking-wide text-blue-700">Selected</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>Page {page} of {Math.max(totalPages, 1)}</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!hasPreviousPage}
              onClick={onPreviousPage}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!hasNextPage}
              onClick={onNextPage}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
        <button
          type="button"
          onClick={onClose}
          className="h-10 flex-1 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onDone}
          className="h-10 flex-[1.4] rounded-xl bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Done ({selectedCount})
        </button>
      </div>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Success                                                                    */
/* -------------------------------------------------------------------------- */

export function SentModal({
  open,
  queued,
  skipped,
  onClose,
}: {
  open: boolean;
  queued: number;
  skipped: number;
  onClose: () => void;
}) {
  return (
    <ModalShell open={open} onClose={onClose} labelledBy="sent-title">
      <div className="px-6 pb-6 pt-8 text-center">
        <div className="relative mx-auto h-20 w-20">
          <span className="sm-ring absolute inset-0 rounded-full bg-emerald-400/40" />
          <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/30">
            <svg
              width="38"
              height="38"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path className="sm-check" d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <span className="sm-fly absolute -right-2 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-white text-blue-600 shadow-md ring-1 ring-slate-100">
            <Send size={15} />
          </span>
        </div>

        <h2
          id="sent-title"
          className="mt-5 text-xl font-semibold text-slate-900"
        >
          Message on its way
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Sending to{" "}
          <span className="font-semibold text-slate-900">
            {queued} user{queued === 1 ? "" : "s"}
          </span>
          . Emails are delivered in the background.
        </p>

        {skipped > 0 && (
          <p className="mt-3 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800">
            {skipped} selected user{skipped === 1 ? " was" : "s were"} skipped
            (suspended or not found).
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="mt-6 h-11 w-full rounded-xl bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Done
        </button>
      </div>
    </ModalShell>
  );
}
