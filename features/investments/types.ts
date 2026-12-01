import type { Asset } from "@/features/wallets/types";
// Native-asset amount (admin flow).
export interface InvestmentInput {
  targetId: string;
  asset: Asset;
  amount: string;
}
// User flow: the live API expects a USD amount string in `amountUSD`.
export interface UserInvestmentInput {
  targetId: string;
  asset: Asset;
  amountUSD: string;
}
import type { InvestmentPlan } from "@/features/investment-plans/types";
export interface Investment {
  _id: string;
  createdAt: string;
  updatedAt?: string;
  userId: string;
  targetId: string;
  targetName: string;
  targetSnapshot: InvestmentPlan;
  market: string;
  assets: string[];
  ticker: string;
  tradeType: "BUY" | "SELL";
  expectedYield: number;
  asset: Asset;
  amount: string;
  status: "active" | "closed";
  mode: "simulation";
  maturityDate: string;
  closedAt?: string | null;
  entryPrice: number;
  currentMarketPrice: number;
  priceUpdatedAt: string;
  maturityTarget: number;
  positionId: string;
  openedByAdminId: string | null;
}

export interface AdminInvestmentInput extends InvestmentInput {
  userId: string;
}