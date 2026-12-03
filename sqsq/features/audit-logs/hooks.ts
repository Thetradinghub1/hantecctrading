"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type { AuditLogPage } from "./types";

export function useAuditLogs(page = 1) {
  return useQuery({
    queryKey: ["admin", "audit-logs", page],
    queryFn: async () =>
      (
        await api.get<AuditLogPage>("/api/v1/admin/audit-logs", {
          params: { page },
        })
      ).data,
  });
}
