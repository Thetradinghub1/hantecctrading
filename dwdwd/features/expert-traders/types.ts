export type ExpertTraderRisk = "low" | "medium" | "high";

export interface ExpertTrader {
  _id: string;
  createdAt: string;
  name: string;
  description: string;
  specialization: string;
  active: boolean;
  updatedBy?: string;
  mode: "simulation";
  tradeStyle: string | null;
  percentageChange: number | null;
  winRate: number | null;
  copiers: number;
  risk: ExpertTraderRisk | null;
}
export interface ExpertFollowing {
  _id: string;
  createdAt: string;
  userId: string;
  traderId: string;
}
