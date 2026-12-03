"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { ApiListResponse } from "@/shared/types/api";
import type { InvestmentPlan } from "./types";
export function useInvestmentPlans(page = 1) {
  return useQuery({
    queryKey: ["investment-plans", page],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<InvestmentPlan>>(
          "/api/v1/investment-plans",
          { params: { page } },
        )
      ).data,
  });
}
export function useInvestmentPlan(id: string) {
  return useQuery({
    queryKey: ["investment-plans", id],
    enabled: !!id,
    queryFn: async () =>
      (await api.get<InvestmentPlan>(`/api/v1/investment-plans/${id}`)).data,
  });
}

export interface AdminInvestmentPlanInput {
  name: string;
  roiPercent: number;
  durationDays: number;
  minAmountUSD: number;
  maxAmountUSD: number;
  assets: string[];
  ticker: "FOREX" | "XAUUSD" | "BTCUSD" | "ELITE 1" | "Commodities";
  side: "BUY" | "SELL";
  isActive: boolean;
}

export function useAdminInvestmentPlans(page = 1) {
  return useQuery({
    queryKey: ["admin", "investment-plans", page],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<InvestmentPlan>>(
          "/api/v1/admin/investment-plans",
          { params: { page } },
        )
      ).data,
  });
}

export function useCreateInvestmentPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: AdminInvestmentPlanInput) =>
      (await api.post<InvestmentPlan>("/api/v1/admin/investment-plans", input))
        .data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "investment-plans"] });
      qc.invalidateQueries({ queryKey: ["investment-plans"] });
    },
  });
}

export function useUpdateInvestmentPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: AdminInvestmentPlanInput & { id: string }) =>
      (
        await api.patch<InvestmentPlan>(
          `/api/v1/admin/investment-plans/${id}`,
          input,
        )
      ).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "investment-plans"] });
      qc.invalidateQueries({ queryKey: ["investment-plans"] });
    },
  });
}

export function useDeleteInvestmentPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      (
        await api.delete<InvestmentPlan>(
          `/api/v1/admin/investment-plans/${id}`,
        )
      ).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "investment-plans"] });
      qc.invalidateQueries({ queryKey: ["investment-plans"] });
    },
  });
}
