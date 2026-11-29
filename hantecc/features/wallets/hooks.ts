"use client";
import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { Wallet } from "./types";
export function useWallets() {
  return useQuery({
    queryKey: ["wallets"],
    queryFn: async () => (await api.get<Wallet[]>("/api/v1/wallets")).data,
  });
}
