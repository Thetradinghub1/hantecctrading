"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/features/auth/store";
import {
  Activity,
  Layers,
  LayoutDashboard,
  Users,
  ArrowLeftRight,
  Wallet,
  ArrowDownToLine,
  Mail,
  Settings,
  Award,
  TrendingUp,
  CandlestickChart,
  ChartNoAxesCombined,
  X,
} from "lucide-react";

interface AdminSidebarProps {
  open: boolean;
  onClose: () => void;
}

const navGroups = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "PLATFORM",
    items: [
      { label: "Users", href: "/admin/users", icon: Users },
      { label: "Send message", href: "/admin/send-message", icon: Mail },
      { label: "Experts", href: "/admin/experts", icon: Award },
      { label: "Investments", href: "/admin/investments", icon: TrendingUp },
      {
        label: "Investment plans",
        href: "/admin/investment-plans",
        icon: ChartNoAxesCombined,
      },
      { label: "Copy trading", href: "/admin/copy-trading", icon: TrendingUp },
    ],
  },
  {
    title: "FINANCIAL OPERATIONS",
    items: [
      { label: "Deposits", href: "/admin/deposits", icon: ArrowDownToLine },
      { label: "Withdrawals", href: "/admin/withdrawals", icon: Wallet },
      {
        label: "Transactions",
        href: "/admin/transactions",
        icon: ArrowLeftRight,
      },
    ],
  },
  {
    title: "CONFIGURATION",
    items: [
      {
        label: "Deposit addresses",
        href: "/admin/deposit-addresses",
        icon: Wallet,
      },
      { label: "Market prices", href: "/admin/market", icon: CandlestickChart },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

export default function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 max-w-[calc(100vw-2rem)] shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white shadow-xl transition-transform duration-200 lg:static lg:z-auto lg:h-dvh lg:w-56 lg:max-w-none lg:translate-x-0 lg:shadow-none ${open ? "translate-x-0" : "-translate-x-full"}`}
    >
      {/* Brand */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 px-4">
        <Link
          href="/admin/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Layers className="h-4 w-4" />
          </span>
          <span className="text-base font-bold tracking-tight text-slate-900">
            Hantecc<span className="font-semibold text-blue-500">Trading</span>
          </span>
        </Link>

        <button
          onClick={onClose}
          aria-label="Close sidebar"
          className="text-slate-500 hover:text-slate-900 lg:hidden"
        >
          <X size={19} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
        <div className="space-y-4">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-[0.13em] text-slate-500">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    (item.href !== "/admin/dashboard" &&
                      pathname.startsWith(`${item.href}/`));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`group flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[12px] font-medium transition-colors ${
                        active
                          ? "bg-blue-600/10 text-blue-600"
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <Icon
                        size={17}
                        strokeWidth={1.8}
                        className={
                          active
                            ? "text-blue-600"
                            : "text-slate-500 group-hover:text-slate-900"
                        }
                      />
                      <span>{item.label}</span>
                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-600" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* Admin profile */}
      <div className="shrink-0 border-t border-slate-200 p-2.5">
        <div className="flex items-center gap-2.5 rounded-lg bg-slate-50 p-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/10 text-sm font-semibold text-blue-600">
            {user?.fullName.charAt(0) ?? "A"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-semibold text-slate-900">
              {user?.fullName ?? "Administrator"}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {user?.email ?? "Admin account"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
