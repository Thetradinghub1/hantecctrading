"use client";

import { Menu, ShieldCheck, UserRound, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/auth/store";
import { useLogout } from "@/features/auth/hooks";

interface AdminTopNavProps {
  onMenuClick: () => void;
}

export default function AdminTopNav({ onMenuClick }: AdminTopNavProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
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
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-[#FFFFFF] px-3 sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#64748B] transition hover:border-white/20 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <Menu size={19} />
        </button>

        <div className="hidden h-8 w-px bg-white/[0.08] sm:block" />

        <div>
          <p className="text-[12px] font-medium tracking-wide text-[#64748B]">
            Administration
          </p>
          <p className="mt-0.5 text-[10px] text-[#64748B]">
            Manage your platform
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden h-7 w-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-500 ring-1 ring-blue-600/20 sm:flex">
          <UserRound size={16} />
        </div>

        <div className="hidden text-left sm:block">
          <p className="text-[12px] font-semibold text-slate-900">
            {user?.fullName ?? "Administrator"}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[#64748B]">
            <ShieldCheck size={11} className="text-blue-500" />
            Super Admin
          </p>
        </div>

        <button
          onClick={signOut}
          disabled={logout.isPending}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-600 hover:bg-slate-100 disabled:opacity-50"
        >
          <LogOut size={13} />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
