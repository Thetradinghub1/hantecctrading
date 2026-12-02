"use client";
import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { AdminDashboard, AllDashboardData, UserDashboard } from "./types";
export const dashboardKeys = {
  user: ["dashboard", "user"] as const,
  admin: ["dashboard", "admin"] as const,
  // Lives under the "dashboard" prefix so invalidateQueries({ queryKey: ["dashboard"] })
  // after any deposit, withdrawal, investment or copy trade refetches it.
  allData: ["dashboard", "all-data"] as const,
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





export function useAllDashboardData() {
  return useQuery<AllDashboardData>({
    queryKey: dashboardKeys.allData,
    queryFn: async () => {
      const response = await api.get<AllDashboardData>(
        "/api/v1/all-dashboard-data"
      );
      return response.data;
    },
    refetchInterval: 20 * 60 * 1000, // 20 minutes
    refetchOnWindowFocus: false,
    // Default mount behaviour: refetch when the data is stale or was invalidated
    // (a mutation happened while this screen was not mounted).
  });
}
