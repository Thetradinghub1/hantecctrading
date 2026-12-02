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

export interface AllDashboardData {
  mode?: string;
  currency?: string;
  user?: {
    id?: string;
    name?: string;
    fullName?: string;
    email?: string;
    walletBalance?: number | string;
    role?: string;
  };
  account?: {
    totalBalance?: number | string;
    availableBalance?: number | string;
    reservedBalance?: number | string;
    investedBalance?: number | string;
    totalInvested?: number | string;
    totalFloatingProfit?: number | string | null;
    equity?: number | string | null;
    freeMargin?: number | string;
    activePositionCount?: number;
    closedPositionCount?: number;
    quotesComplete?: boolean;
  };
  investmentSummary?: {
    totalInvested?: number | string;
    totalFloatingProfit?: number | string | null;
    equity?: number | string | null;
    activeInvestments?: number;
    quotesComplete?: boolean;
  };
  activeInvestments?: Array<Record<string, unknown>>;
  closedInvestments?: Array<Record<string, unknown>>;
  marketSnapshot?: { available?: boolean; data?: unknown } | unknown;
  pending?: {
    deposits?: { amountUSD?: number | string; count?: number };
    withdrawals?: { amountUSD?: number | string; count?: number };
  };
  recentActivity?: Array<Record<string, unknown>>;
  plans?: Array<Record<string, unknown>>;
  depositAddresses?: Array<Record<string, unknown>>;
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