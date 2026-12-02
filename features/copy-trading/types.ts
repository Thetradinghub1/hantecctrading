import type { Asset } from "@/features/wallets/types";
export interface CopyTradingInput {
  targetId: string;
  asset: Asset;
  amountUSD: string;
}
import type { ExpertTrader } from "@/features/expert-traders/types";
export interface CopyTrade {
  _id: string;
  createdAt: string;
  userId: string;
  accountName: string | null;
  targetId: string;
  targetName: string;
  targetSnapshot: ExpertTrader;
  asset: Asset;
  amount?: string;
  amountUSD?: string;
  status: "active" | "closed";
  mode: "simulation";
  closedAt?: string;
}
