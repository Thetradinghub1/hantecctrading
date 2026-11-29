"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { ApiListResponse } from "@/shared/types/api";
import type {
  ExpertFollowing,
  ExpertTrader,
  ExpertTraderRisk,
} from "./types";

export function useExpertTraders(page = 1) {
  return useQuery({
    queryKey: ["expert-traders", page],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<ExpertTrader>>("/api/v1/expert-traders", {
          params: { page },
        })
      ).data,
  });
}
export function useFollowingExperts(page = 1) {
  return useQuery({
    queryKey: ["expert-traders", "following", page],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<ExpertFollowing>>(
          "/api/v1/expert-traders/following",
          { params: { page } },
        )
      ).data,
  });
}
export function useExpertTrader(id: string) {
  return useQuery({
    queryKey: ["expert-traders", id],
    enabled: !!id,
    queryFn: async () =>
      (await api.get<ExpertTrader>(`/api/v1/expert-traders/${id}`)).data,
  });
}
export function useFollowExpert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      (await api.post(`/api/v1/expert-traders/${id}/follow`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["expert-traders"] }),
  });
}
export function useUnfollowExpert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      (await api.delete(`/api/v1/expert-traders/${id}/follow`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["expert-traders"] }),
  });
}

export interface AdminExpertTraderInput {
  name: string;
  description: string;
  specialization: string;
  active: boolean;
  tradeStyle?: string;
  percentageChange?: number;
  winRate?: number;
  risk?: ExpertTraderRisk;
}

export function useAdminExpertTraders(page = 1) {
  return useQuery({
    queryKey: ["admin", "expert-traders", page],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<ExpertTrader>>(
          "/api/v1/admin/expert-traders",
          { params: { page } },
        )
      ).data,
  });
}

export function useCreateExpertTrader() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: AdminExpertTraderInput) =>
      (await api.post<ExpertTrader>("/api/v1/admin/expert-traders", input))
        .data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "expert-traders"] });
      qc.invalidateQueries({ queryKey: ["expert-traders"] });
      qc.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    },
  });
}

export function useUpdateExpertTrader() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: AdminExpertTraderInput & { id: string }) =>
      (
        await api.patch<ExpertTrader>(
          `/api/v1/admin/expert-traders/${id}`,
          input,
        )
      ).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "expert-traders"] });
      qc.invalidateQueries({ queryKey: ["expert-traders"] });
    },
  });
}

export function useDeleteExpertTrader() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      (await api.delete(`/api/v1/admin/expert-traders/${id}`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "expert-traders"] });
      qc.invalidateQueries({ queryKey: ["expert-traders"] });
    },
  });
}
