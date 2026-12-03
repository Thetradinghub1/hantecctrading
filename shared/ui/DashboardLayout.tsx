"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import TopNav from "./TopNav";
import Sidebar from "./SideBar";
import DepositEventsListener from "./DepositEventsListener";
import WithdrawalEventsListener from "./WithdrawalEventsListener";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // Remember which page the sidebar was opened on; it counts as open only there.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const sidebarOpen = openedAt === pathname;
  const closeSidebar = () => setOpenedAt(null);
  const isDashboard = pathname === "/user/dashboard";

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpenedAt(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenedAt(null);
    };
    desktop.addEventListener("change", onChange);
    window.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", onChange);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="flex h-dvh min-w-0 overflow-hidden bg-[#F8FAFC] text-slate-700 antialiased">
      <DepositEventsListener audience="user" />
      <WithdrawalEventsListener />
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden"
        />
      )}
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <TopNav
          onMenuClick={() => setOpenedAt((cur) => (cur === pathname ? null : pathname))}
        />
        <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-3 sm:p-5">
          {isDashboard ? children : <div key={pathname}>{children}</div>}
        </main>
      </div>
    </div>
  );
}