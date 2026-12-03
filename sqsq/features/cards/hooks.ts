"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { AddCardInput, CardTopUpResult, SavedCard } from "./types";

export function useCards() {
  return useQuery({
    queryKey: ["cards"],
    queryFn: async () => (await api.get<SavedCard[]>("/api/v1/cards")).data,
  });
}

export function useAddCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: AddCardInput) =>
      (await api.post<SavedCard>("/api/v1/cards", input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cards"] }),
  });
}

export function useRemoveCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/v1/cards/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cards"] }),
  });
}

export function useSetDefaultCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/api/v1/cards/${id}/default`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cards"] }),
  });
}

export function useCardTopUp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { cardId: string; amountUSD: string }) =>
      (
        await api.post<CardTopUpResult>(
          `/api/v1/cards/${input.cardId}/topup`,
          { amountUSD: input.amountUSD },
        )
      ).data,
    onSuccess: () => {
      // The deposit stream also refreshes these; this makes the sender's own screen instant.
      qc.invalidateQueries({ queryKey: ["wallets"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["all-dashboard-data"] });
      qc.invalidateQueries({ queryKey: ["deposits"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
