"use client";
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/shared/api/axios";
import { authKeys, useMe } from "@/features/auth/hooks";
import type {
  AdminUserBalance,
  BulkMessageInput,
  BulkMessageResult,
  ChangeUserStatusInput,
  SetAdminUserBalanceInput,
  UpdateProfileInput,
} from "./types";
import type { AdminUser } from "./types";
import type { ApiListResponse, ApiSuccess } from "@/shared/types/api";
export { useMe };
export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateProfileInput) =>
      (await api.patch("/api/v1/users/me", input)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: authKeys.me });
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });
}
export function useAdminUsers(
  params: {
    page?: number;
    search?: string;
    status?: string;
  } = {},
) {
  return useQuery({
    queryKey: ["admin", "users", params],
    queryFn: async () =>
      (
        await api.get<ApiListResponse<AdminUser>>("/api/v1/admin/users", {
          params,
        })
      ).data,
  });
}

export function useAdminUserNames(userIds: string[]) {
  const uniqueUserIds = [...new Set(userIds.filter(Boolean))];
  const queries = useQueries({
    queries: uniqueUserIds.map((userId) => ({
      queryKey: ["admin", "users", { page: 1, search: userId }],
      queryFn: async () =>
        (
          await api.get<ApiListResponse<AdminUser>>("/api/v1/admin/users", {
            params: { page: 1, search: userId },
          })
        ).data,
    })),
  });

  const names: Record<string, string> = {};
  queries.forEach((query, index) => {
    const userId = uniqueUserIds[index];
    const user = query.data?.data.find((item) => item._id === userId);
    if (user?.fullName) names[userId] = user.fullName;
  });

  return {
    names,
    isPending: queries.some((query) => query.isPending),
    error: queries.find((query) => query.error)?.error,
  };
}

export function useChangeUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: {
      id: string;
    } & ChangeUserStatusInput) =>
      (await api.patch<ApiSuccess>(`/api/v1/admin/users/${id}/status`, input))
        .data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
}

export function useUpdateAdminUserName() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, fullName }: { id: string; fullName: string }) =>
      (
        await api.patch<unknown>(
          `/api/v1/admin/users/${encodeURIComponent(id)}`,
          { fullName },
        )
      ).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
}

export function useSetAdminUserBalance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: { id: string } & SetAdminUserBalanceInput) =>
      (
        await api.patch<AdminUserBalance>(
          `/api/v1/admin/users/${encodeURIComponent(id)}/balance`,
          input,
        )
      ).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      qc.invalidateQueries({ queryKey: ["admin", "transactions"] });
      qc.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
      qc.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    },
  });
}

export function useDeleteAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      (
        await api.delete<ApiSuccess>(
          `/api/v1/admin/users/${encodeURIComponent(id)}`,
        )
      ).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
}

export function useSendBulkMessage() {
  return useMutation({
    mutationFn: async (input: BulkMessageInput) =>
      (
        await api.post<BulkMessageResult>(
          "/api/v1/admin/users/message",
          input,
        )
      ).data,
  });
}
