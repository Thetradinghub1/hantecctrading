"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Mail, Send, Users, X } from "lucide-react";
import Link from "next/link";
import { useAdminSettings } from "@/features/settings/hooks";
import { useAdminUsers, useSendBulkMessage } from "@/features/users/hooks";
import {
  ConfirmSendModal,
  RecipientPickerModal,
  SentModal,
} from "./send-message-modals";

const MAX_RECIPIENTS = 500;
const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15";

export default function SendMessageScreen() {
  const [mode, setMode] = useState<"selected" | "all">("selected");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sentOpen, setSentOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const users = useAdminUsers({ page, search: search || undefined });
  const send = useSendBulkMessage();
  const settings = useAdminSettings();

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const rows = (users.data?.data ?? []).filter(
    (user) => user.role === "user" && user.status !== "suspended",
  );
  const selectedIds = Object.keys(selected);
  const allOnPageSelected =
    rows.length > 0 && rows.every((user) => Boolean(selected[user._id]));
  const hasContent = subject.trim().length > 0 && message.trim().length > 0;
  const hasRecipients =
    mode === "all" ||
    (selectedIds.length > 0 && selectedIds.length <= MAX_RECIPIENTS);
  const canSubmit = hasContent && hasRecipients && !send.isPending;

  const senderName =
    settings.data?.senderName || settings.data?.companyName || "Your account";
  const senderEmail = settings.data?.senderEmail || "default sender";

  function toggle(id: string, name: string) {
    setSelected((current) => {
      const next = { ...current };
      if (next[id]) delete next[id];
      else next[id] = name;
      return next;
    });
  }

  function togglePage() {
    setSelected((current) => {
      const next = { ...current };
      if (allOnPageSelected) rows.forEach((user) => delete next[user._id]);
      else rows.forEach((user) => (next[user._id] = user.fullName));
      return next;
    });
  }

  function openConfirmation(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    setConfirmOpen(true);
  }

  function confirmSend() {
    if (!canSubmit) return;

    send.mutate(
      {
        ...(mode === "all" ? { all: true } : { userIds: selectedIds }),
        subject: subject.trim(),
        message: message.trim(),
      },
      {
        onSuccess: () => {
          setConfirmOpen(false);
          setSentOpen(true);
          setSubject("");
          setMessage("");
          setSelected({});
          setSearchInput("");
          setSearch("");
          setPage(1);
        },
      },
    );
  }

  const recipientNames = Object.values(selected);
  const pagination = users.data?.pagination;

  return (
    <main className="w-full">
      <div className="mb-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-600/15 bg-blue-600/10 text-blue-600">
            <Mail size={19} />
          </span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              Send message
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Compose an email and choose who should receive it.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={openConfirmation}
        className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]"
      >
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Recipients</h2>
              <p className="mt-1 text-xs text-slate-500">
                Choose specific users or send to all active users.
              </p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Users size={17} />
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode("selected")}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                mode === "selected"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Choose users
            </button>
            <button
              type="button"
              onClick={() => setMode("all")}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                mode === "all"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              All active users
            </button>
          </div>

          {mode === "all" ? (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-900">
                Email everyone
              </p>
              <p className="mt-1 text-xs leading-5 text-amber-800">
                The email will be sent to all eligible user accounts. Admin and
                suspended accounts are excluded.
              </p>
            </div>
          ) : (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-left transition hover:border-blue-400 hover:bg-blue-50/50"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm ring-1 ring-slate-200">
                    <Users size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-slate-800">
                      {selectedIds.length
                        ? "Manage selected users"
                        : "Choose recipients"}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      {selectedIds.length
                        ? `${selectedIds.length} user${selectedIds.length === 1 ? "" : "s"} selected`
                        : "Click to search and select users"}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white">
                  {selectedIds.length ? "Edit" : "Select users"}
                </span>
              </button>

              {selectedIds.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {recipientNames.slice(0, 8).map((name, index) => (
                    <span
                      key={`${selectedIds[index]}-${name}`}
                      className="inline-flex px-2 max-w-full items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 py-1 pl-3 pr-1.5 text-xs font-medium text-blue-800"
                    >
                      <span className="max-w-[10rem] truncate">{name}</span>
                      <button
                        type="button"
                        onClick={() => toggle(selectedIds[index], name)}
                        aria-label={`Remove ${name}`}
                        className="rounded-full p-1 text-blue-500 transition hover:bg-blue-100 hover:text-blue-800"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  {selectedIds.length > 8 && (
                    <button
                      type="button"
                      onClick={() => setPickerOpen(true)}
                      className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                    >
                      +{selectedIds.length - 8} more
                    </button>
                  )}
                </div>
              )}

              {selectedIds.length > MAX_RECIPIENTS && (
                <p className="mt-3 text-xs text-rose-600">
                  Select at most {MAX_RECIPIENTS} users, or choose All active users.
                </p>
              )}
            </div>
          )}
        </section>

        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Message details</h2>

          <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
            <p>
              Sending as{" "}
              <span className="font-semibold text-slate-800">{senderName}</span>{" "}
              &lt;{senderEmail}&gt;
            </p>
            <Link
              href="/admin/settings"
              className="mt-1.5 inline-block font-semibold text-blue-600 hover:underline"
            >
              Change sender in Settings
            </Link>
          </div>

          <label className="mt-4 block text-xs font-semibold text-slate-600">
            Subject
            <input
              value={subject}
              maxLength={150}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="Enter email subject"
              className={`${inputClass} mt-1.5`}
            />
          </label>

          <label className="mt-4 block text-xs font-semibold text-slate-600">
            Message
            <textarea
              value={message}
              maxLength={2000}
              rows={8}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Write your message here…"
              className={`${inputClass} mt-1.5 resize-y`}
            />
          </label>
          <p className="mt-1 text-right text-[11px] text-slate-400">
            {message.length}/2000
          </p>

          {send.error && (
            <p
              role="alert"
              className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
            >
              {send.error.message}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {send.isPending ? (
              <>
                <LoaderCircle size={16} className="animate-spin" /> Sending…
              </>
            ) : (
              <>
                <Send size={16} />
                {mode === "all"
                  ? "Send to all active users"
                  : `Send to ${selectedIds.length} selected`}
              </>
            )}
          </button>
        </section>
      </form>

      <RecipientPickerModal
        open={pickerOpen}
        users={rows}
        loading={users.isPending}
        error={users.error?.message}
        search={searchInput}
        onSearchChange={setSearchInput}
        selected={selected}
        onToggle={toggle}
        onTogglePage={togglePage}
        allOnPageSelected={allOnPageSelected}
        page={pagination?.page ?? page}
        totalPages={pagination?.totalPages ?? 1}
        hasPreviousPage={Boolean(pagination?.hasPreviousPage)}
        hasNextPage={Boolean(pagination?.hasNextPage)}
        onPreviousPage={() => setPage((current) => Math.max(1, current - 1))}
        onNextPage={() => setPage((current) => current + 1)}
        onClose={() => setPickerOpen(false)}
        onDone={() => setPickerOpen(false)}
      />

      <ConfirmSendModal
        open={confirmOpen}
        allUsers={mode === "all"}
        recipientNames={recipientNames}
        subject={subject}
        message={message}
        sender={`${senderName} <${senderEmail}>`}
        pending={send.isPending}
        error={send.error?.message}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={confirmSend}
      />

      <SentModal
        open={sentOpen}
        queued={send.data?.queued ?? 0}
        skipped={send.data?.skipped ?? 0}
        onClose={() => setSentOpen(false)}
      />
    </main>
  );
}
