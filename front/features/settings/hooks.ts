"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { AdminSettings, SettingsInput } from "./types";

const key = ["admin", "settings"] as const;

export function useAdminSettings() {
  return useQuery({
    queryKey: key,
    queryFn: async () =>
      (await api.get<AdminSettings>("/api/v1/admin/settings")).data,
  });
}

export function useSaveSettings(exists: boolean) {
  const qc = useQueryClient();
  return useMutation({
    // First save creates the record (POST); later saves update it (PATCH).
    mutationFn: async (input: SettingsInput) =>
      (
        exists
          ? await api.patch<AdminSettings>("/api/v1/admin/settings", input)
          : await api.post<AdminSettings>("/api/v1/admin/settings", input)
      ).data,
    onSuccess: (data) => qc.setQueryData(key, data),
  });
}
