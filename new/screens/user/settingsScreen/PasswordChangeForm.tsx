"use client";

import { useState, type FormEvent } from "react";
import FormField from "./FormField";
import { useChangePassword } from "@/features/auth/hooks";

export default function PasswordChangeForm() {
  const changePassword = useChangePassword();
  const [form, setForm] = useState({
    currentPassword: "",
    password: "",
    confirmPassword: "",
  });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await changePassword.mutateAsync(form);
      setForm({ currentPassword: "", password: "", confirmPassword: "" });
    } catch {
      /* Error is rendered below. */
    }
  }
  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Change password
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Use at least 12 characters. This action signs out all active sessions.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField
          id="current-password"
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={(event) =>
            setForm({ ...form, currentPassword: event.target.value })
          }
          required
          maxLength={128}
        />
        <FormField
          id="new-password"
          label="New password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={(event) =>
            setForm({ ...form, password: event.target.value })
          }
          required
          minLength={12}
          maxLength={128}
        />
        <FormField
          id="confirm-new-password"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={(event) =>
            setForm({ ...form, confirmPassword: event.target.value })
          }
          required
          minLength={12}
          maxLength={128}
        />
      </div>
      {form.confirmPassword && form.password !== form.confirmPassword && (
        <p className="text-sm text-rose-700">Passwords do not match.</p>
      )}
      {changePassword.error && (
        <p role="alert" className="text-sm text-rose-700">
          {changePassword.error.message}
        </p>
      )}
      {changePassword.isSuccess && (
        <p role="status" className="text-sm text-emerald-700">
          Password changed. Please sign in again.
        </p>
      )}
      <button
        disabled={
          changePassword.isPending ||
          !form.password ||
          form.password !== form.confirmPassword
        }
        className="h-10 rounded-lg bg-blue-600 px-5 text-xs font-semibold text-white disabled:opacity-50"
      >
        {changePassword.isPending ? "Updating…" : "Change password"}
      </button>
    </form>
  );
}
