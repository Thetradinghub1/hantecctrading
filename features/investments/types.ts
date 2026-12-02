import type { Asset } from "@/features/wallets/types";
import type { InvestmentPlan } from "@/features/investment-plans/types";

export interface InvestmentInput {
  planId: string;
  amount: number;
}

export interface Investment {
  id: string;
  userId: string;
  accountName?: string | null;
  planId: string;
  planName: string;
  amount: number;
  roi: number;
  status: "active" | "closed";
  startDate: string;
  endDate: string;
  netProfit: number;
  initialPrice: number;
  assets: string | string[];
  benchmark: string;
  marketSymbol: string;

  _id?: string;
  targetId?: string;
  targetName?: string;
  targetSnapshot?: InvestmentPlan;
  market?: string;
  ticker?: string;
  tradeType?: "BUY" | "SELL";
  side?: "BUY" | "SELL";
  expectedYield?: number;
  asset?: Asset;
  createdAt?: string;
  updatedAt?: string;
  closedAt?: string | null;
  entryPrice?: number;
  currentMarketPrice?: number;
  priceUpdatedAt?: string;
  maturityTarget?: number;
  maturityDate?: string;
  positionId?: string;
  openedByAdminId?: string | null;
  mode?: "simulation";
  floatingProfit?: number;
  floatingProfitPercent?: number;
}

export interface AdminInvestmentInput extends InvestmentInput {
  userId: string;
}