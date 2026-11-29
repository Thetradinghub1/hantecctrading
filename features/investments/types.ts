import type { Asset } from "@/features/wallets/types";
export interface InvestmentInput {
  targetId: string;
  asset: Asset;
  amount: string;
}
import type { InvestmentPlan } from "@/features/investment-plans/types";
export interface Investment {
  _id: string;
  createdAt: string;
  userId: string;
  targetId: string;
  targetName: string;
  targetSnapshot: InvestmentPlan;
  asset: Asset;
  amount: string;
  status: "active" | "closed";
  mode: "simulation";
  maturityDate: string;
  closedAt?: string;
}

export interface AdminInvestmentInput extends InvestmentInput {
  userId: string;
}