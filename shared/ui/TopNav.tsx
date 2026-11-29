"use client";

import { ChevronDown, Menu, LogOut, UserRound, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/features/auth/store";
import { useLogout } from "@/features/auth/hooks";
import { useUserDashboard } from "@/features/dashboard/hooks";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

interface TopNavProps {
  onMenuClick: () => void;
}

export default function TopNav({ onMenuClick }: TopNavProps) {
  const router = useRouter();
  const [showAssetBalances, setShowAssetBalances] = useState(false);
  const assetBalancesRef = useRef<HTMLDivElement>(null);
  const user = useAuthStore((state) => state.user);
  const dashboard = useUserDashboard();
  const wallets = dashboard.data?.wallets ?? [];
  const walletBalance = wallets.reduce(
    (total, wallet) => total + (Number(wallet.availableUsdDemo) || 0),
    0,
  );
  const logout = useLogout();

  useEffect(() => {
    if (!showAssetBalances) return;
    function closeOnOutsideClick(event: PointerEvent) {
      if (!assetBalancesRef.current?.contains(event.target as Node)) {
        setShowAssetBalances(false);
      }
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [showAssetBalances]);

  async function signOut() {
    try {
      await logout.mutateAsync();
    } catch {
      /* Local session state is cleared by the mutation. */
    } finally {
      router.replace("/login");
    }
  }
  return (
    <header className="relative z-40 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-[#FFFFFF]/95 px-3 backdrop-blur-xl sm:px-5 lg:px-7">
      {/* Left section */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-white/20 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <Menu size={19} />
        </button>

        <div ref={assetBalancesRef} className="relative min-w-0">
          <button
            type="button"
            aria-expanded={showAssetBalances}
            aria-controls="topnav-asset-balances"
            aria-label="Toggle individual asset balances"
            onClick={() => setShowAssetBalances((visible) => !visible)}
            className="flex min-w-0 items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/80 px-2 py-1.5 text-left transition hover:bg-blue-50 sm:gap-2.5 sm:px-3"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white text-[#0645F5] shadow-sm">
              <Wallet size={15} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[8px] font-semibold uppercase tracking-[0.08em] text-slate-500 sm:text-[9px] sm:tracking-[0.12em]">
                Total balance
              </span>
              <span className="block text-xs font-bold tabular-nums text-slate-900">
                {dashboard.isPending
                  ? "Loading…"
                  : dashboard.error
                    ? "—"
                    : currency.format(walletBalance)}
              </span>
            </span>
            <ChevronDown
              size={14}
              className={`shrink-0 text-slate-500 transition-transform ${
                showAssetBalances ? "rotate-180" : ""
              }`}
            />
          </button>
          {showAssetBalances && (
            <div
              id="topnav-asset-balances"
              className="absolute left-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg"
            >
              <p className="mb-2 text-xs font-semibold text-slate-900">
                Balances by asset
              </p>
              {dashboard.isPending ? (
                <p className="py-2 text-xs text-slate-500">
                  Loading balances…
                </p>
              ) : dashboard.error ? (
                <p role="alert" className="py-2 text-xs text-rose-600">
                  Could not load balances.
                </p>
              ) : wallets.length ? (
                <ul className="divide-y divide-slate-100">
                  {wallets.map((wallet) => (
                    <li
                      key={wallet.asset}
                      className="flex items-center justify-between gap-3 py-2 first:pt-1 last:pb-1"
                    >
                      <span className="text-xs font-semibold text-slate-700">
                        {wallet.asset}
                      </span>
                      <span className="text-right">
                        <span className="block text-xs font-medium tabular-nums text-slate-900">
                          {wallet.available} {wallet.asset}
                        </span>
                        <span className="block text-[10px] tabular-nums text-slate-500">
                          {currency.format(
                            Number(wallet.availableUsdDemo) || 0,
                          )}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-2 text-xs text-slate-500">
                  No asset balances available.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden h-8 w-8 items-center justify-center rounded-lg border border-blue-600/20 bg-blue-600/10 text-blue-500 sm:flex">
          <UserRound size={16} />
        </div>

        <div className="hidden text-left sm:block">
          <p className="text-[12px] font-semibold text-slate-900">
            {user?.fullName ?? "Account"}
          </p>
          <p className="mt-0.5 text-[10px] text-slate-500">
            {user?.role === "admin" ? "Administrator" : "Personal account"}
          </p>
        </div>

        <button
          onClick={signOut}
          disabled={logout.isPending}
          aria-label="Sign out"
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50 sm:px-3"
        >
          <LogOut size={14} />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
