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
  active: boolean;
  updatedBy?: string;
  mode: "simulation";
  direction?: "buy" | "sell";
  expectedRoiPercent?: number;
  referencePriceUSD?: string;
}
