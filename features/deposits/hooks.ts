"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { ApiListResponse } from "@/shared/types/api";
import type {
  AdminDepositAddress,
  Deposit,
  DepositAsset,
  DepositInput,
  DepositListParams,
  DepositResponse,
  UpdateDepositAddressInput,
} from "./types";
export function useDepositAssets() {
  return useQuery({
    queryKey: ["deposits", "assets"],
    queryFn: async () =>
      (await api.get<DepositAsset[]>("/api/v1/deposits/assets")).data,
  });
}
export function useDepositAddress(asset: string, enabled = true) {
  return useQuery({
    queryKey: ["deposits", "address", asset],
    enabled: !!asset && enabled,
    queryFn: async () =>
      (
        await api.get<DepositAsset>(
          `/api/v1/deposits/addresses/${encodeURIComponent(asset)}`,
        )
      ).data,
  });
}
export function useDeposits(params: DepositListParams = {}) {
  return useQuery({
    queryKey: ["deposits", params],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<DepositResponse>>(
          "/api/v1/deposits",
          { params },
        )
      ).data,
  });
}
export function useDeposit(id: string) {
  return useQuery({
    queryKey: ["deposits", id],
    enabled: !!id,
    queryFn: async () =>
      (await api.get<DepositResponse>(`/api/v1/deposits/${id}`)).data,
  });
}
export function useCreateDeposit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: DepositInput) =>
      (await api.post<Deposit>("/api/v1/deposits", input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["deposits"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["all-dashboard-data"] });
    },
  });
}
export function useSubmitDeposit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      (await api.post<Deposit>(`/api/v1/deposits/${id}/submit`, {})).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["deposits"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["all-dashboard-data"] });
    },
  });
}

export function useAdminDeposits(params: DepositListParams = {}) {
  return useQuery({
    queryKey: ["admin", "deposits", params],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<DepositResponse>>(
          "/api/v1/admin/deposits",
          { params },
        )
      ).data,
  });
}

export function useAdminDeposit(id: string) {
  return useQuery({
    queryKey: ["admin", "deposits", id],
    enabled: !!id,
    queryFn: async () =>
      (await api.get<DepositResponse>(`/api/v1/admin/deposits/${id}`)).data,
  });
}

export function useReviewDeposit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      id: string;
      decision: "approve" | "reject";
      reason?: string;
    }) => {
      const body =
        input.decision === "reject"
          ? { reason: input.reason ?? "Rejected by administrator" }
          : undefined;
      return (
        await api.post<Deposit>(
          `/api/v1/admin/deposits/${input.id}/${input.decision}`,
          body,
        )
      ).data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "deposits"] });
      qc.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    },
  });
}

export function useDeleteAdminDeposit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      (
        await api.delete<{ ok: true }>(
          `/api/v1/admin/users/${encodeURIComponent(id)}/users`,
        )
      ).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "deposits"] });
      qc.invalidateQueries({ queryKey: ["deposits"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["all-dashboard-data"] });
      qc.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
    },
  });
}

export function useAdminDepositAddresses() {
  return useQuery({
    queryKey: ["admin", "deposit-addresses"],
    queryFn: async () =>
      (await api.get<AdminDepositAddress[]>("/api/v1/admin/deposit-addresses"))
        .data,
  });
}

export function useUpdateDepositAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      asset,
      ...input
    }: UpdateDepositAddressInput & { asset: string }) =>
      (
        await api.patch<{ ok: true }>(
          `/api/v1/admin/deposit-addresses/${asset}`,
          input,
        )
      ).data,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["admin", "deposit-addresses"] }),
  });
}