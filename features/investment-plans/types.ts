export type PlanMarket = "FOREX" | "XAU" | "MIXED";

export interface InvestmentPlan {
  _id: string;
  createdAt: string;
  name: string;
  roiPercent: number;
  durationDays: number;
  minAmountUSD: number;
  maxAmountUSD: number;
  market: PlanMarket;
  assets: string[];
  ticker: string;
  side: "BUY" | "SELL";
  isActive: boolean;
  updatedBy: string;
  updatedAt?: string;
};
