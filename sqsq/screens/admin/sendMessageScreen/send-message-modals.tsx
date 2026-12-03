"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Check, LoaderCircle, Search, X, Mail, Users } from "lucide-react";

/* -------------------------------------------------------------------------- */
/* Design tokens                                                              */
/* -------------------------------------------------------------------------- */

const focusRing =
  "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2";

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

/* -------------------------------------------------------------------------- */
/* Shell                                                                      */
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
  locked?: boolean;
  labelledBy: string;
  children: React.ReactNode;
}) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !locked) closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, locked]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="sm-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !locked) onClose();
      }}
    >
      <style>{`
        @keyframes sm-fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes sm-rise {
          from { opacity: 0; transform: translateY(16px) scale(.98) }
          to { opacity: 1; transform: none }
        }
        @keyframes sm-draw { to { stroke-dashoffset: 0 } }
        .sm-backdrop {
          position: fixed; inset: 0; z-index: 60;
          display: flex; align-items: center; justify-content: center;
          padding: 16px;
          background: rgba(15, 23, 42, 0.45);
          backdrop-filter: blur(4px);
          animation: sm-fade .18s ease-out both;
        }
        .sm-card {
          position: relative;
          display: flex; flex-direction: column;
          width: 100%; max-width: 420px; max-height: 78vh;
          overflow: hidden;
          background: #fff;
          border: 1px solid rgba(15, 23, 42, 0.08);
          border-radius: 24px;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 32px 80px -20px rgba(15, 23, 42, 0.35);
          animation: sm-rise .24s cubic-bezier(.2,.9,.3,1) both;
        }
        .sm-check { stroke-dasharray: 32; stroke-dashoffset: 32; animation: sm-draw .4s .15s ease-out forwards }
        
        @media (max-width: 639px) {
          .sm-backdrop { align-items: flex-end; padding: 0; }
          .sm-card {
            max-width: none; max-height: 88vh;
            border-radius: 24px 24px 0 0;
            animation: sm-rise .24s cubic-bezier(.2,.9,.3,1) both;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .sm-backdrop, .sm-card { animation: none }
          .sm-check { animation: none; stroke-dashoffset: 0 }
        }
      `}</style>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="sm-card"
      >
        {children}
      </section>
    </div>,
    document.body,
  );
}

function CloseButton({
  onClick,
  disabled,
  label,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="-mr-1.5 -mt-1 rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40"
    >
      <X size={18} />
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Confirm                                                                     */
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
  const shown = recipientNames.slice(0, 3);
  const extra = recipientNames.length - shown.length;
  const count = recipientNames.length;

  return (
    <ModalShell
      open={open}
      onClose={onCancel}
      locked={pending}
      labelledBy="confirm-send-title"
    >
      <div className="flex items-start justify-between gap-4 px-6 pt-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Mail size={18} />
          </span>
          <div>
            <h2
              id="confirm-send-title"
              className="text-lg font-semibold tracking-tight text-slate-900"
            >
              Ready to send?
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Review the details below — this can't be undone.
            </p>
          </div>
        </div>
        <CloseButton onClick={onCancel} disabled={pending} label="Close" />
      </div>

      <div className="mt-5 min-h-0 flex-1 overflow-y-auto px-6">
        <dl className="space-y-2.5 rounded-2xl bg-slate-50 p-4 text-sm">
          <div className="grid grid-cols-[3.75rem_1fr] gap-3">
            <dt className="text-slate-500">From</dt>
            <dd className="truncate font-medium text-slate-900">{sender}</dd>
          </div>
          <div className="grid grid-cols-[3.75rem_1fr] gap-3">
            <dt className="text-slate-500">To</dt>
            <dd className="min-w-0 text-slate-900">
              {allUsers ? (
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Users size={14} className="text-slate-400" />
                  All active users
                </span>
              ) : (
                <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                  {shown.map((name, i) => (
                    <span key={name + i} className="max-w-[10rem] truncate font-medium">
                      {name}
                      {i < shown.length - 1 || extra > 0 ? "," : ""}
                    </span>
                  ))}
                  {extra > 0 && (
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                      +{extra} more
                    </span>
                  )}
                  {count > 1 && extra <= 0 && (
                    <span className="text-slate-500">({count} users)</span>
                  )}
                </span>
              )}
            </dd>
          </div>
          <div className="grid grid-cols-[3.75rem_1fr] gap-3">
            <dt className="text-slate-500">Subject</dt>
            <dd className="break-words font-medium text-slate-900">{subject}</dd>
          </div>
        </dl>

        <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
            Message preview
          </p>
          <p className="line-clamp-6 whitespace-pre-line break-words text-sm leading-relaxed text-slate-700">
            {message}
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}
      </div>

      <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className={`${btnBase} h-10 px-4 text-slate-700 hover:bg-slate-200/70`}
        >
          Keep editing
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className={`${btnBase} ${focusRing} h-10 min-w-[8.5rem] bg-blue-600 px-5 text-white shadow-sm hover:bg-blue-700`}
        >
          {pending ? (
            <>
              <LoaderCircle size={16} className="animate-spin" /> Sending…
            </>
          ) : allUsers ? (
            "Send to everyone"
          ) : (
            `Send to ${count} user${count === 1 ? "" : "s"}`
          )}
        </button>
      </div>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Recipient picker                                                           */
/* -------------------------------------------------------------------------- */

export type RecipientUser = {
  _id: string;
  fullName: string;
  email: string;
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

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
      <div className="flex items-start justify-between gap-4 px-5 pt-5">
        <div>
          <h2 id="recipient-picker-title" className="text-lg font-semibold tracking-tight text-slate-900">
            Add recipients
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Your picks stick around as you search and page.
          </p>
        </div>
        <CloseButton onClick={onClose} label="Close recipient selection" />
      </div>

      <div className="px-5 pt-4">
        {/* 
          FIXED: Replaced absolute positioning with Flexbox to guarantee the 
          icon and input never overlap. Used inline styles to bypass any missing Tailwind resets.
        */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          height: "44px",
          padding: "0 14px",
          backgroundColor: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "12px",
          transition: "all 0.2s"
        }}>
          <Search size={16} style={{ color: "#94a3b8", flexShrink: 0 }} />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by name or email"
            aria-label="Search users"
            style={{
              flex: 1,
              width: "100%",
              border: "none",
              outline: "none",
              background: "transparent",
              fontSize: "14px",
              color: "#0f172a",
            }}
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}
      </div>

      <div className="mt-4 flex min-h-0 flex-1 flex-col">
        <label className="flex cursor-pointer items-center gap-3 border-y border-slate-100 bg-slate-50/70 px-5 py-2.5 text-sm font-medium text-slate-600">
          <input
            type="checkbox"
            checked={allOnPageSelected}
            onChange={onTogglePage}
            disabled={loading || users.length === 0}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          Select everyone on this page
        </label>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex h-48 items-center justify-center gap-2 text-sm text-slate-500">
              <LoaderCircle size={16} className="animate-spin" /> Loading users…
            </div>
          ) : users.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center gap-2 px-6 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Search size={18} />
              </span>
              <p className="text-sm text-slate-500">
                {search
                  ? `No one matches "${search}". Try a different name or email.`
                  : "No users to show yet."}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {users.map((user) => {
                const checked = Boolean(selected[user._id]);
                return (
                  <li key={user._id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => onToggle(user._id, user.fullName)}
                      className={`flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 ${
                        checked ? "bg-blue-50/60" : ""
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                          checked ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {checked ? <Check size={16} strokeWidth={2.5} /> : initials(user.fullName)}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-sm font-medium text-slate-900">
                          {user.fullName}
                        </span>
                        <span className="truncate text-xs text-slate-500">
                          {user.email}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-2.5 text-xs text-slate-500">
          <span>
            Page {page} of {Math.max(totalPages, 1)}
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              disabled={!hasPreviousPage}
              onClick={onPreviousPage}
              className="rounded-lg px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!hasNextPage}
              onClick={onNextPage}
              className="rounded-lg px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* FIXED: Footer stack. Add button is now full width. */}
      <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4">
        <button
          type="button"
          onClick={onDone}
          className={`${btnBase} ${focusRing} h-11 w-full bg-blue-600 text-white shadow-sm hover:bg-blue-700`}
        >
          {selectedCount > 0 ? `Add ${selectedCount} user${selectedCount === 1 ? '' : 's'}` : "Done"}
        </button>
        
        <div className="flex items-center justify-between px-1 text-sm">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-900">
              {selectedCount} selected
            </span>
            {selectedCount > 0 && (
              <button
                type="button"
                onClick={() => Object.keys(selected).forEach((id) => onToggle(id, selected[id]))}
                className="font-medium text-blue-600 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Clear
              </button>
            )}
          </div>
          
          <button
            type="button"
            onClick={onClose}
            className="font-medium text-slate-500 transition-colors hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Cancel
          </button>
        </div>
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
      <div className="px-6 pb-6 pt-10 text-center">
        <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
          <span className="absolute inset-0 rounded-full bg-emerald-500/10" />
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 shadow-sm">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path className="sm-check" d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
        </span>

        <h2 id="sent-title" className="mt-6 text-lg font-semibold tracking-tight text-slate-900">
          Queued for {queued} user{queued === 1 ? "" : "s"}
        </h2>
        <p className="mx-auto mt-1.5 max-w-[28ch] text-sm text-slate-600">
          We'll deliver these in the background. It may take a few minutes to reach everyone.
        </p>

        {skipped > 0 && (
          <p className="mt-5 rounded-xl bg-amber-50 p-3 text-left text-sm text-amber-900">
            {skipped} selected user{skipped === 1 ? " was" : "s were"} skipped
            because {skipped === 1 ? "their account is" : "their accounts are"} suspended or no longer exist.
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          autoFocus
          className={`${btnBase} ${focusRing} mt-6 h-11 w-full bg-slate-900 text-white hover:bg-slate-800`}
        >
          Done
        </button>
      </div>
    </ModalShell>
  );
}