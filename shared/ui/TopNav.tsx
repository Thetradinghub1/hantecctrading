"use client";

import { Menu, LogOut, UserRound, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/auth/store";
import { useLogout } from "@/features/auth/hooks";
import { useWallets } from "@/features/wallets/hooks";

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
  const user = useAuthStore((state) => state.user);
  const wallets = useWallets();
  const walletBalance = Number(wallets.data?.balance);
  const logout = useLogout();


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

        <div className="flex min-w-0 items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/80 px-2 py-1.5 sm:gap-2.5 sm:px-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white text-[#0645F5] shadow-sm">
            <Wallet size={15} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[8px] font-semibold uppercase tracking-[0.08em] text-slate-500 sm:text-[9px] sm:tracking-[0.12em]">
              Shared USD balance
            </span>
            <span className="block text-xs font-bold tabular-nums text-slate-900">
              {wallets.isPending
                ? "Loading…"
                : wallets.error
                  ? "—"
                  : Number.isFinite(walletBalance)
                    ? currency.format(walletBalance)
                    : "—"}
            </span>
          </span>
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