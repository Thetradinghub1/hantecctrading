"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { ApiListResponse } from "@/shared/types/api";
import type {
  Withdrawal,
  WithdrawalInput,
  WithdrawalListParams,
} from "./types";
export function useWithdrawals(params: WithdrawalListParams = {}) {
  return useQuery({
    queryKey: ["withdrawals", params],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<Withdrawal>>("/api/v1/withdrawals", {
          params,
        })
      ).data,
  });
}
export function useWithdrawal(id: string) {
  return useQuery({
    queryKey: ["withdrawals", id],
    enabled: !!id,
    queryFn: async () =>
      (await api.get<Withdrawal>(`/api/v1/withdrawals/${id}`)).data,
  });
}
export function useCreateWithdrawal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: WithdrawalInput) =>
      (await api.post<Withdrawal>("/api/v1/withdrawals", input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["withdrawals"] });
      qc.invalidateQueries({ queryKey: ["wallets"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["all-dashboard-data"] });
    },
    onError: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["withdrawals"] }),
        qc.invalidateQueries({ queryKey: ["wallets"] }),
      ]);
    },
  });
}

export function useAdminWithdrawals(params: WithdrawalListParams = {}) {
  return useQuery({
    queryKey: ["admin", "withdrawals", params],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<Withdrawal>>(
          "/api/v1/admin/withdrawals",
          { params },
        )
      ).data,
  });
}

export function useAdminWithdrawal(id: string) {
  return useQuery({
    queryKey: ["admin", "withdrawals", id],
    enabled: !!id,
    queryFn: async () =>
      (await api.get<Withdrawal>(`/api/v1/admin/withdrawals/${id}`)).data,
  });
}

export function useReviewWithdrawal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      id: string;
      decision: "approve" | "reject" | "complete";
      reason?: string;
    }) => {
      const body =
        input.decision === "reject"
          ? { reason: input.reason ?? "Rejected by administrator" }
          : undefined;
      return (
        await api.post<Withdrawal>(
          `/api/v1/admin/withdrawals/${input.id}/${input.decision}`,
          body,
        )
      ).data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "withdrawals"] });
      qc.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    },
  });
}
