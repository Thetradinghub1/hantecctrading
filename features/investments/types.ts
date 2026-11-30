import type { Asset } from "@/features/wallets/types";
export interface InvestmentInput {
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
  asset: Asset;
  amount?: string;
  amountUSD?: string;
  status: "pending" | "open" | "active" | "closed";
  mode: "simulation";
  maturityDate: string | null;
  closedAt?: string | null;
  name?: string;
  direction?: "buy" | "sell";
  assets?: string[];
  expectedRoiPercent?: number | null;
  entryPriceUSD?: string | null;
  maturityTargetUSD?: string | null;
  entryDate?: string | null;
  positionId?: string;
  currentMarketPriceUSD?: string | null;
  floatingProfitUSD?: string | null;
  openedAt?: string | null;
  openedByAdminId?: string | null;
  closureReason?: string;
}

export interface AdminInvestmentInput extends InvestmentInput {
  userId: string;
}