"use client";
import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { ApiListResponse } from "@/shared/types/api";
import type { TransactionResponse } from "./types";
export function useTransactions(page = 1) {
  return useQuery({
    queryKey: ["transactions", page],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<TransactionResponse>>(
          "/api/v1/transactions",
          { params: { page } },
        )
      ).data,
  });
}
export function useTransaction(id: string) {
  return useQuery({
    queryKey: ["transactions", id],
    enabled: !!id,
    queryFn: async () =>
      (await api.get<TransactionResponse>(`/api/v1/transactions/${id}`)).data,
  });
}

export function useAdminTransactions(page = 1) {
  return useQuery({
    queryKey: ["admin", "transactions", page],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<TransactionResponse>>(
          "/api/v1/admin/transactions",
          { params: { page } },
        )
      ).data,
  });
}
