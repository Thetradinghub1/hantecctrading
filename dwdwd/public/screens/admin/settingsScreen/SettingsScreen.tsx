"use client";

import { useState } from "react";
import { CheckCircle2, LoaderCircle, Settings } from "lucide-react";
import { useAdminSettings, useSaveSettings } from "@/features/settings/hooks";
import type { AdminSettings, SettingsInput } from "@/features/settings/types";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

export default function SettingsScreen() {
  const settings = useAdminSettings();
  return (
    <main className="w-full">
      <div className="mb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-600/20 bg-blue-600/10 text-blue-600">
            <Settings size={18} />
          </span>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Settings
          </h1>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Company contact details and the sender used for every email the
          platform sends.
        </p>
      </div>

      {settings.isPending ? (
        <LoadingIndicator label="Loading settings…" />
      ) : settings.error ? (
        <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {settings.error.message}
        </p>
      ) : (
        <SettingsForm
          key={`${settings.data.configured}-${settings.data.updatedAt}`}
          initial={settings.data}
        />
      )}
    </main>
  );
}

function SettingsForm({ initial }: { initial: AdminSettings }) {
  const save = useSaveSettings(initial.configured);
  const [form, setForm] = useState<SettingsInput>({
    companyName: initial.companyName,
    supportEmail: initial.supportEmail,
    senderName: initial.senderName,
    senderEmail: initial.senderEmail,
    phoneNumber: initial.phoneNumber,
    whatsappNumber: initial.whatsappNumber,
    address: initial.address,
    websiteUrl: initial.websiteUrl,
    emailFooter: initial.emailFooter,
  });
  const set =
    (field: keyof SettingsInput) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((current) => ({ ...current, [field]: event.target.value }));

  const canSave =
    form.companyName.trim() !== "" &&
    form.supportEmail.trim() !== "" &&
    !save.isPending;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSave) return;
    save.mutate(
      Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, v.trim()]),
      ) as SettingsInput,
    );
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {!initial.configured && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 xl:col-span-2">
          Settings haven&apos;t been saved yet. Fill this in and save to create
          them.
        </p>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Company</h2>
        <label className="mt-3 block text-xs font-medium text-slate-600">
          Company name
          <input value={form.companyName} maxLength={120} onChange={set("companyName")} className={inputClass} />
        </label>
        <label className="mt-3 block text-xs font-medium text-slate-600">
          Website
          <input value={form.websiteUrl} onChange={set("websiteUrl")} placeholder="https://example.com" className={inputClass} />
        </label>
        <label className="mt-3 block text-xs font-medium text-slate-600">
          Address
          <textarea value={form.address} rows={3} maxLength={300} onChange={set("address")} className={`${inputClass} resize-y`} />
        </label>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Contact</h2>
        <label className="mt-3 block text-xs font-medium text-slate-600">
          Support email
          <input type="email" value={form.supportEmail} onChange={set("supportEmail")} placeholder="support@example.com" className={inputClass} />
        </label>
        <p className="mt-1 text-[11px] text-slate-500">
          Shown in email footers. Replies to platform emails go here.
        </p>
        <label className="mt-3 block text-xs font-medium text-slate-600">
          Phone number
          <input value={form.phoneNumber} onChange={set("phoneNumber")} placeholder="+234 800 000 0000" className={inputClass} />
        </label>
        <label className="mt-3 block text-xs font-medium text-slate-600">
          WhatsApp number
          <input value={form.whatsappNumber} onChange={set("whatsappNumber")} placeholder="+234 800 000 0000" className={inputClass} />
        </label>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 xl:col-span-2">
        <h2 className="text-sm font-semibold text-slate-900">Email sender</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="block text-xs font-medium text-slate-600">
            Sender name
            <input value={form.senderName} maxLength={80} onChange={set("senderName")} placeholder="Hantecmarket" className={inputClass} />
          </label>
          <label className="block text-xs font-medium text-slate-600">
            Sender email (From)
            <input type="email" value={form.senderEmail} onChange={set("senderEmail")} placeholder="payments@example.com" className={inputClass} />
          </label>
        </div>
        <p className="mt-1 text-[11px] text-slate-500">
          Your email provider must allow this address (for Gmail, add it under
          &quot;Send mail as&quot;). If it doesn&apos;t, the provider will replace it with
          the account address.
        </p>
        <label className="mt-3 block text-xs font-medium text-slate-600">
          Email footer text
          <textarea value={form.emailFooter} rows={3} maxLength={500} onChange={set("emailFooter")} placeholder="Shown at the bottom of every email." className={`${inputClass} resize-y`} />
        </label>
      </section>

      <div className="xl:col-span-2">
        {save.error && (
          <p role="alert" className="mb-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            {save.error.message}
          </p>
        )}
        {save.isSuccess && (
          <p role="status" className="mb-3 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
            <CheckCircle2 size={16} /> Settings saved.
          </p>
        )}
        <button
          type="submit"
          disabled={!canSave}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {save.isPending ? (
            <>
              <LoaderCircle size={16} className="animate-spin" /> Saving…
            </>
          ) : initial.configured ? (
            "Save changes"
          ) : (
            "Create settings"
          )}
        </button>
      </div>
    </form>
  );
}
