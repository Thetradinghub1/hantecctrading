"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useForgotPassword } from "@/features/auth/hooks";

export default function ForgotPasswordScreen() {
  const forgotPassword = useForgotPassword();
  const [email, setEmail] = useState("");
  const [requested, setRequested] = useState(false);

  async function requestResetLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRequested(false);
    try {
      await forgotPassword.mutateAsync({ email: email.trim() });
      setEmail("");
      setRequested(true);
    } catch {
      // The API error is displayed in the form.
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-blue-600">
          Password reset
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">
          Reset your password
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Enter your email address and we’ll send a password reset link if an
          account exists.
        </p>
        <form onSubmit={requestResetLink} className="mt-5 space-y-4">
          <label className="block text-xs font-medium text-slate-700">
            Email
            <input
              required
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setRequested(false);
                forgotPassword.reset();
              }}
              className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
            />
          </label>
          {requested && (
            <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
              If an account exists for that email, a password reset link has
              been sent. Check your inbox and spam folder.
            </p>
          )}
          {forgotPassword.error && (
            <p role="alert" className="text-sm text-rose-700">
              {forgotPassword.error.message}
            </p>
          )}
          <button
            disabled={forgotPassword.isPending || !email.trim()}
            className="h-11 w-full rounded-lg bg-blue-600 text-sm font-semibold text-white disabled:opacity-50"
          >
            {forgotPassword.isPending ? "Sending link…" : "Send reset link"}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-slate-500">
          <Link href="/login" className="font-semibold text-blue-700">
            Back to login
          </Link>
        </p>
      </section>
    </main>
  );
}
