import type { Asset } from "@/features/wallets/types";
export type WithdrawalNetwork =
  "Bitcoin Native" | "Ethereum (ERC20)" | "TRON (TRC20)";
export type WithdrawalStatus =
  "pending" | "approved" | "completed" | "rejected";
export interface WithdrawalInput {
  asset: Asset;
  amountUSD: string;
  fullName: string;
  phoneNumber: string;
  network: WithdrawalNetwork;
  destination: string;
}
export interface Withdrawal {
  _id: string;
  createdAt: string;
  userId: string;
  accountName: string | null;
  asset: Asset;
  amount: string;
  amountUSD?: string;
  fullName: string;
  phoneNumber: string;
  destination: string;
  network: WithdrawalNetwork;
  status: WithdrawalStatus;
  mode: "simulation";
  reviewedBy?: string;
  reviewedAt?: string;
  reason?: string;
}
export interface WithdrawalListParams {
  status?: string;
  page?: number;
}
