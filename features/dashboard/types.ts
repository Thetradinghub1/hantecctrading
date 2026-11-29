import type { Wallet } from "@/features/wallets/types";
import type { Transaction } from "@/features/transactions/types";

export interface UserDashboard {
  mode: "simulation";
  wallets: Wallet[];
  activeInvestments: number;
  closedInvestments: number;
  pendingDeposits: number;
  pendingWithdrawals: number;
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
