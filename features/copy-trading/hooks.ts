"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { ApiListResponse } from "@/shared/types/api";
import type { CopyTrade } from "./types";
import type { CopyTradingInput } from "./types";
export function useCopyTrades(page = 1) {
  return useQuery({
    queryKey: ["copy-trading", page],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<CopyTrade>>("/api/v1/copy-trading", {
          params: { page },
        })
      ).data,
  });
}
export function useCopyTrade(id: string) {
  return useQuery({
    queryKey: ["copy-trading", id],
    enabled: !!id,
    queryFn: async () =>
      (await api.get<CopyTrade>(`/api/v1/copy-trading/${id}`)).data,
  });
}
export function useStartCopyTrade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CopyTradingInput) =>
      (await api.post<CopyTrade>("/api/v1/copy-trading", {
        targetId: input.targetId,
        amount: input.amountUSD,
      })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["copy-trading"] });
      qc.invalidateQueries({ queryKey: ["wallets"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["expert-traders"] });
    },
  });
}
export function useStopCopyTrade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      (await api.patch<CopyTrade>(`/api/v1/copy-trading/${id}/stop`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["copy-trading"] });
      qc.invalidateQueries({ queryKey: ["wallets"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["expert-traders"] });
    },
  });
}

export function useAdminCopyTrades(page = 1) {
  return useQuery({
    queryKey: ["admin", "copy-trading", page],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<CopyTrade>>(
          "/api/v1/admin/copy-trading",
          { params: { page } },
        )
      ).data,
  });
}

export function useCloseAdminCopyTrade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      (await api.post<CopyTrade>(`/api/v1/admin/copy-trading/${id}/close`))
        .data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "copy-trading"] });
      qc.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    },
  });
}
