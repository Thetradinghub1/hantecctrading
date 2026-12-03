"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Layers,
  LayoutDashboard,
  ArrowDownLeft,
  ArrowUpRight,
  Target,
  TrendingUp,
  Users,
  ArrowLeftRight,
  Settings,
  LogOut,
  X,
} from "lucide-react";
import { useAuthStore } from "@/features/auth/store";
import { useLogout } from "@/features/auth/hooks";

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

const navigation = [
  {
    label: null,
    items: [
      { label: "Dashboard", href: "/user/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "WALLET",
    items: [
      { label: "Deposit", href: "/user/deposit", icon: ArrowDownLeft },
      { label: "Withdraw", href: "/user/withdraw", icon: ArrowUpRight },
      { label: "Invest", href: "/user/invest", icon: Target },
    ],
  },
  {
    label: "MARKET",
    items: [
      { label: "Copy Trade", href: "/user/copy-trading", icon: TrendingUp },
      { label: "Expert Traders", href: "/user/expert-traders", icon: Users },
    ],
  },
  {
    label: "ACCOUNT & PREFERENCES",
    items: [
      {
        label: "Transactions",
        href: "/user/transactions",
        icon: ArrowLeftRight,
      },
      { label: "Settings", href: "/user/settings", icon: Settings },
    ],
  },
];

export default function Sidebar({ open = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();
  const displayName = user?.fullName.trim() || user?.email || "Account";
  const nameParts = user?.fullName.trim().split(/\s+/).filter(Boolean) ?? [];
  const initials =
    nameParts
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "A";

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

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
    <aside
      className={`fixed inset-y-0 left-0 z-5000 flex h-dvh w-64 max-w-[calc(100vw-2rem)] shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white shadow-xl transition-transform duration-200 lg:static lg:z-auto lg:h-dvh lg:max-w-none lg:translate-x-0 lg:shadow-none ${open ? "translate-x-0" : "-translate-x-full"}`}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
        <Link
          href="/user/dashboard"
          onClick={onClose}
          className="group flex items-center gap-2.5"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white transition-colors group-hover:bg-blue-500">
            <Layers className="size-4" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Hantec<span className="font-semibold text-blue-500">market</span>
          </span>
        </Link>
        <button
          onClick={onClose}
          aria-label="Close sidebar"
          className="text-slate-500 transition hover:text-slate-900 lg:hidden"
        >
          <X size={19} />
        </button>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
        {navigation.map((group) => (
          <div key={group.label ?? "overview"} className="mb-5">
            {group.label && (
              <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-500">
                {group.label}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={`relative flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-all ${active ? "bg-blue-600/10 text-blue-600" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
                  >
                    {active && (
                      <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-blue-600" />
                    )}
                    <Icon
                      size={17}
                      strokeWidth={1.8}
                      className={active ? "text-blue-600" : "text-slate-500"}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-slate-200 px-4 py-4">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-sm font-semibold text-blue-600">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900">
              {displayName}
            </p>
            <p className="mt-0.5 truncate text-[10px] text-slate-500">
              {user?.email || "User Account"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={signOut}
          disabled={logout.isPending}
          aria-label="Sign out"
          className="flex h-9 w-full items-center gap-3 rounded-lg px-3 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50"
        >
          <LogOut size={16} />
          {logout.isPending ? "Signing out…" : "Sign Out"}
        </button>
      </div>
    </aside>
  );
}

