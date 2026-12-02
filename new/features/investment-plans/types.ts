export type PlanCategory = "FOREX" | "XAUUSD" | "XAGUSD" | "ELITE 1" | "Commodities";

export interface InvestmentPlan {
  _id: string;
  createdAt: string;
  name: string;
  roiPercent: number;
  durationDays: number;
  minAmountUSD: number;
  maxAmountUSD: number;
  assets: string[];
  ticker: PlanCategory;
  side: "BUY" | "SELL";
  isActive: boolean;
  updatedBy: string;
  updatedAt?: string;
};
