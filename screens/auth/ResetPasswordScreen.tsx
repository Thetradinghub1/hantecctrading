"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useResetPassword } from "@/features/auth/hooks";

type Props = {
  token: string;
};

export default function ResetPasswordScreen({ token: queryToken }: Props) {
  const resetPassword = useResetPassword();
  // The emailed link carries the token after a "#", which the server never sees, so read it here.
  const [token, setToken] = useState(queryToken);
  const [linkChecked, setLinkChecked] = useState(false);
  useEffect(() => {
    const fromHash = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("token");
    if (fromHash) setToken(fromHash);
    // Keep the token out of the address bar and browser history once it has been read.
    if (fromHash || window.location.search)
      window.history.replaceState(null, "", window.location.pathname);
    setLinkChecked(true);
  }, []);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [completed, setCompleted] = useState(false);
  const tokenIsValid = /^[a-f0-9]{64}$/.test(token);
  const passwordsMatch = password === confirmPassword;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tokenIsValid || password.length < 12 || !passwordsMatch) return;

    try {
      await resetPassword.mutateAsync({ token, password, confirmPassword });
      setCompleted(true);
    } catch {
      // The API error is displayed in the form.
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-blue-600">
          Account security
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">
          Set a new password
        </h1>

        {!linkChecked ? null : completed ? (
          <div className="mt-5 space-y-4">
            <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
              Your password was reset successfully. Sign in with your new
              password.
            </p>
            <Link
              href="/login"
              className="flex h-11 w-full items-center justify-center rounded-lg bg-blue-600 text-sm font-semibold text-white"
            >
              Back to login
            </Link>
          </div>
        ) : !tokenIsValid ? (
          <div className="mt-5 space-y-4">
            <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
              This password reset link is invalid. Request a new link to
              continue.
            </p>
            <Link
              href="/forgot-password"
              className="flex h-11 w-full items-center justify-center rounded-lg bg-blue-600 text-sm font-semibold text-white"
            >
              Request a new reset link
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Choose a new password with at least 12 characters.
            </p>
            <form onSubmit={submit} className="mt-5 space-y-4">
              <label className="block text-xs font-medium text-slate-700">
                New password
                <input
                  required
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={128}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    resetPassword.reset();
                  }}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700">
                Confirm new password
                <input
                  required
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={128}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    resetPassword.reset();
                  }}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                />
              </label>
              {confirmPassword && !passwordsMatch && (
                <p className="text-sm text-rose-700">Passwords do not match.</p>
              )}
              {resetPassword.error && (
                <p role="alert" className="text-sm text-rose-700">
                  {resetPassword.error.message}
                </p>
              )}
              <button
                disabled={
                  resetPassword.isPending ||
                  password.length < 12 ||
                  !passwordsMatch
                }
                className="h-11 w-full rounded-lg bg-blue-600 text-sm font-semibold text-white disabled:opacity-50"
              >
                {resetPassword.isPending ? "Resetting password…" : "Reset password"}
              </button>
            </form>
          </>
        )}

        {!completed && (
          <p className="mt-5 text-center text-xs text-slate-500">
            <Link href="/login" className="font-semibold text-blue-700">
              Back to login
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}
