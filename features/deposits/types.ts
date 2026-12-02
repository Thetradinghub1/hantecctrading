import type { Asset } from "@/features/wallets/types";
export interface DepositInput {
  asset: Asset;
  amountUSD: string;
}
export type DepositStatus = "draft" | "pending" | "approved" | "rejected";
export interface Deposit {
  _id: string;
  createdAt: string;
  userId: string;
  asset: Asset;
  amount: string;
  amountUSD?: string;
  label: string | null;
  network: string;
  status: DepositStatus;
  mode: "simulation";
  updatedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reason?: string;
  demoReference?: string;
}
export interface DepositResponse extends Deposit {
  accountName: string | null;
  label: string;
}
export interface DepositAsset {
  asset: Asset;
  network: string;
  label: string | null;
  mode: "simulation";
}
export type AdminDepositAddress = DepositAsset;
export interface UpdateDepositAddressInput {
  label: string;
  active: boolean;
}
export interface DepositListParams {
  status?: string;
  page?: number;
}
