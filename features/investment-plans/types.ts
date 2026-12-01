export interface InvestmentPlan {
  _id: string;
  createdAt: string;
  name: string;
  description: string;
  durationDays: number;
  minUsdCents: number;
  maxUsdCents: number;
  market: string;
  assets: string[];
  ticker: string;
  tradeType: "BUY" | "SELL";
  expectedYield: number;
  active: boolean;
  updatedBy?: string;
  updatedAt?: string;
  mode: "simulation";
}
