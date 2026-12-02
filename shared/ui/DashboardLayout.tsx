"use client";

import { ReactNode, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import TopNav from "./TopNav";
import Sidebar from "./SideBar";
import DepositEventsListener from "./DepositEventsListener";
import WithdrawalEventsListener from "./WithdrawalEventsListener";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const isDashboard = pathname === "/user/dashboard";

  return (
    <div className="flex h-dvh min-w-0 overflow-hidden bg-[#F8FAFC] text-slate-700 antialiased">
      <DepositEventsListener audience="user" />
      <WithdrawalEventsListener />
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden"
        />
      )}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <TopNav onMenuClick={() => setSidebarOpen((current) => !current)} />
        <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-3 sm:p-5">
          {isDashboard ? (
            children
          ) : (
            <motion.div
              key={pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}