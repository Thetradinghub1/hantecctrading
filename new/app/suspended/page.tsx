"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ShieldAlert } from "lucide-react";
import { useLogout } from "@/features/auth/hooks";

export default function SuspendedPage() {
  const router = useRouter();
  const logout = useLogout();
  const [error, setError] = useState("");

  async function signOut() {
    setError("");
    try {
      await logout.mutateAsync();
      router.replace("/login");
    } catch (logoutError) {
      setError(
        logoutError instanceof Error
          ? logoutError.message
          : "Unable to sign out. Please try again.",
      );
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-4">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg sm:p-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert size={28} />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Account suspended
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Access to your account has been suspended. Please contact support if
          you believe this is a mistake.
        </p>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
          >
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={() => void signOut()}
          disabled={logout.isPending}
          className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut size={16} />
          {logout.isPending ? "Signing out…" : "Sign out"}
        </button>
      </section>
    </main>
  );
}
