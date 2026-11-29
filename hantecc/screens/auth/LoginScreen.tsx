// app/login/page.tsx
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useConfirmRegistration, useLogin, useMe } from "@/features/auth/hooks";
import { homeForRole } from "@/features/auth/utils";
import type { ConfirmInput } from "@/features/auth/types";
import {
  Eye,
  EyeOff,
  Layers,
  LoaderCircle,
  Lock,
  Mail,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react";

export default function LoginScreen() {
  const router = useRouter();
  const login = useLogin();
  const confirm = useConfirmRegistration();
  const { refetch: fetchUser } = useMe({ enabled: false });
  const [form, setForm] = useState({ email: "", password: "" });
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const result = await login.mutateAsync(form);
      if (result.challenge) return;
      const user = result.user ?? (await fetchUser()).data;
      if (!user)
        throw new Error(
          "Signed in, but the account profile could not be loaded.",
        );
      router.replace(homeForRole(user.role));
    } catch {
      /* Mutation error is rendered below. */
    }
  };

  const handleConfirm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const challenge = login.data?.challenge;
    if (!challenge) return;
    const input: ConfirmInput = {
      challengeToken: challenge.challengeToken,
      answers: challenge.positions.map((position) => ({
        position,
        word: (answers[position] ?? "").trim(),
      })),
    };
    try {
      const result = await confirm.mutateAsync(input);
      if (result.user) router.replace(homeForRole(result.user.role));
    } catch {
      // Challenge errors are rendered below.
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#FFFFFF] text-slate-700 lg:h-screen lg:min-h-0 lg:overflow-hidden">
      {/* Ambient orange lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-64 h-[420px] w-[420px] rounded-full border border-blue-600/20 bg-blue-600/[0.035] shadow-[0_0_80px_rgba(249,115,22,0.08)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[300px] -left-[120px] h-[380px] w-[580px] rotate-[12deg] rounded-[50%] border border-blue-600/30 bg-gradient-to-t from-blue-600/20 via-blue-600/[0.04] to-transparent blur-[1px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-200px] left-[-70px] h-[300px] w-[480px] rounded-full bg-blue-700/[0.08] blur-[80px]"
      />

      {/* Header */}
      <header className="relative z-10 shrink-0 border-b border-slate-200">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center px-4 sm:px-6 lg:px-12">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-[0_0_18px_rgba(249,115,22,0.2)]">
              <Layers className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Hantecc<span className="text-blue-500">Trading</span>
            </span>
          </Link>

        </div>
      </header>

      {/* Main login content */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-1 content-center items-center gap-4 px-4 py-3 sm:px-6 sm:py-6 lg:grid-cols-[1fr_0.95fr] lg:gap-14 lg:overflow-hidden lg:px-12 lg:py-6">
        {/* Intro */}
        <section className="hidden max-w-[520px] lg:block">
          <div className="mb-4 flex items-center gap-3">
            <span className="rounded-full border border-blue-600/70 bg-blue-600/[0.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-blue-500">
              Welcome <span className="text-blue-600">back</span>
            </span>
            <span className="hidden h-px flex-1 bg-gradient-to-r from-stone-700 to-transparent sm:block" />
          </div>

          <h1 className="text-4xl font-bold leading-[0.98] tracking-tight text-slate-900 sm:text-5xl lg:text-[4rem]">
            Pick up where
            <br />
            <span className="font-light italic text-blue-600">
              you left off.
            </span>
          </h1>

          <p className="mt-5 max-w-md text-sm leading-6 text-slate-700 sm:text-base sm:leading-7">
            Log in to your HanteccTrading account to track allocations, review plan
            terms, and monitor your ledger.
          </p>

          <div className="mt-8 grid max-w-[520px] grid-cols-1 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3 sm:gap-4 sm:border-0 sm:pt-0">
            <div className="flex items-center gap-2.5 sm:block">
              <ShieldCheck className="h-6 w-6 shrink-0 text-blue-600 sm:mb-2" />
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Secure &amp; Trusted
                </p>
                <p className="mt-0.5 text-[10px] leading-4 text-slate-500">
                  Your assets, our priority.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 border-slate-200 sm:block sm:border-l sm:pl-4">
              <TrendingUp className="h-6 w-6 shrink-0 text-blue-600 sm:mb-2" />
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  High Returns
                </p>
                <p className="mt-0.5 text-[10px] leading-4 text-slate-500">
                  Grow your wealth.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 border-slate-200 sm:block sm:border-l sm:pl-4">
              <Zap className="h-6 w-6 shrink-0 text-blue-600 sm:mb-2" />
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Fast Access
                </p>
                <p className="mt-0.5 text-[10px] leading-4 text-slate-500">
                  Back in seconds.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Login form */}
        <section className="w-full py-2 lg:self-center lg:py-0">
          <div className="mx-auto max-w-[460px] rounded-2xl border border-blue-400/20 bg-white/[0.045] p-5 shadow-[0_18px_70px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-7 lg:p-6">
            <div className="mb-5">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Log in to your account
              </h2>
              <p className="mt-2 text-xs text-slate-600 sm:text-sm">
                Enter your credentials to continue.
              </p>
            </div>

            <form
              onSubmit={login.data?.challenge ? handleConfirm : handleSubmit}
              className="space-y-3.5"
            >
              {login.error && (
                <p
                  role="alert"
                  className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
                >
                  {login.error.message}
                </p>
              )}
              {login.data?.challenge ? (
                <>
                  <p className="text-sm text-slate-600">
                    Verify your recovery phrase by entering the three words at
                    the positions requested below.
                  </p>
                  {login.data.challenge.positions.map((position) => (
                    <label
                      key={position}
                      className="block text-xs font-medium text-slate-700"
                    >
                      Recovery word #{position}
                      <input
                        required
                        value={answers[position] ?? ""}
                        onChange={(event) =>
                          setAnswers((current) => ({
                            ...current,
                            [position]: event.target.value,
                          }))
                        }
                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                      />
                    </label>
                  ))}
                  {confirm.error && (
                    <p role="alert" className="text-sm text-rose-700">
                      {confirm.error.message}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <div>
                    <label htmlFor="email" className="sr-only">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={254}
                        value={form.email}
                        onChange={(event) =>
                          setForm({ ...form, email: event.target.value })
                        }
                        placeholder="Email address"
                        className="h-11 w-full rounded-xl border border-white/15 bg-[#FFFFFF]/90 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-600 hover:border-white/25 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="password"
                        className="text-xs font-medium text-slate-700"
                      >
                        Password
                      </label>
                      <Link
                        href="/forgot-password"
                        className="text-xs font-semibold text-blue-500 transition hover:text-blue-500"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        maxLength={128}
                        value={form.password}
                        onChange={(event) =>
                          setForm({ ...form, password: event.target.value })
                        }
                        placeholder="Password"
                        className="h-11 w-full rounded-xl border border-white/15 bg-[#FFFFFF]/90 pl-11 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-600 hover:border-white/25 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-600 transition hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={login.isPending || confirm.isPending}
                className="group mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-5 text-sm font-bold text-white shadow-[0_6px_22px_rgba(249,115,22,0.2)] transition hover:from-blue-500 hover:to-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-[#FFFFFF] disabled:cursor-wait disabled:opacity-60"
              >
                {login.isPending
                  ? "Signing in…"
                  : confirm.isPending
                    ? "Confirming…"
                    : login.data?.challenge
                      ? "Confirm recovery words"
                      : "Continue"}
                {(login.isPending || confirm.isPending) && (
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
              </button>
            </form>

            <div className="mt-5 flex items-center gap-3 text-xs text-slate-600">
              <span className="h-px flex-1 bg-white/10" />
              <span>
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-blue-500 transition hover:text-blue-500"
                >
                  Sign up
                </Link>
              </span>
              <span className="h-px flex-1 bg-white/10" />
            </div>
          </div>
        </section>
      </div>

      {/* Full-width footer divider */}
      <footer className="relative z-10 shrink-0 border-t border-slate-200">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-2 px-4 py-4 text-[10px] text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-12">
          <span>
            © {new Date().getFullYear()} HanteccTrading. All rights reserved.
          </span>
          <span>
            Target returns depend on plan terms and market conditions.
          </span>
        </div>
      </footer>
    </main>
  );
}
