"use client";
import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { AdminDashboard, UserDashboard } from "./types";
export const dashboardKeys = {
  user: ["dashboard", "user"] as const,
  admin: ["dashboard", "admin"] as const,
};
export function useUserDashboard() {
  return useQuery({
    queryKey: dashboardKeys.user,
    queryFn: async () =>
      (await api.get<UserDashboard>("/api/v1/dashboard")).data,
  });
}
export function useAdminDashboard() {
  return useQuery({
    queryKey: dashboardKeys.admin,
    queryFn: async () =>
      (await api.get<AdminDashboard>("/api/v1/admin/dashboard")).data,
  });
}
