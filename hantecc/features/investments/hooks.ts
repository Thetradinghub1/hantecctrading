"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { ApiListResponse } from "@/shared/types/api";
import type { Investment } from "./types";
import type { InvestmentInput } from "./types";
export function useInvestments(
  params: {
    page?: number;
    status?: string;
  } = {},
) {
  return useQuery({
    queryKey: ["investments", params],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<Investment>>("/api/v1/investments", {
          params,
        })
      ).data,
  });
}
export function useInvestment(id: string) {
  return useQuery({
    queryKey: ["investments", id],
    enabled: !!id,
    queryFn: async () =>
      (await api.get<Investment>(`/api/v1/investments/${id}`)).data,
  });
}
export function useCreateInvestment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: InvestmentInput) =>
      (await api.post<Investment>("/api/v1/investments", input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["investments"] });
      qc.invalidateQueries({ queryKey: ["wallets"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useAdminInvestments(
  params: { page?: number; status?: string } = {},
) {
  return useQuery({
    queryKey: ["admin", "investments", params],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<Investment>>(
          "/api/v1/admin/investments",
          { params },
        )
      ).data,
  });
}

export function useCloseInvestment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      (await api.post<Investment>(`/api/v1/admin/investments/${id}/close`))
        .data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "investments"] });
      qc.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    },
  });
}
