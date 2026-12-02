"use client";
import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { AvailableBalance } from "./types";
export function useWallets() {
  return useQuery({
    queryKey: ["wallets"],
    queryFn: async () =>
      (await api.get<AvailableBalance>("/api/v1/balance")).data,
  });
}


export interface WalletAssetBalance {
  asset: "BTC" | "ETH" | "USDT";
  available: string;
  reserved: string;
  invested: string;
}

export function useWalletAssetBalances() {
  return useQuery({
    queryKey: ["wallet-asset-balances"],
    queryFn: async () =>
      (await api.get<WalletAssetBalance[]>("/api/v1/wallets")).data,
  });
}
