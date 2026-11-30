import type { Transaction } from "@/features/transactions/types";

export interface UserDashboard {
  mode: "simulation";
  currency: "USD";
  balance: string;
  reserved: string;
  invested: string;
  activeInvestments: number;
  pendingInvestments: number;
  closedInvestments: number;
  pendingDeposits: string;
  pendingWithdrawals: string;
  recentTransactions: Transaction[];
}

export interface AdminDashboard {
  mode: "simulation";
  counts: {
    users: number;
    deposits: number;
    withdrawals: number;
    plans: number;
    investments: number;
    traders: number;
    copies: number;
    transactions: number;
  };
}
