import type { Pagination } from "@/shared/types/api";

export interface AuditLog {
  _id: string;
  createdAt: string;
  actorId: string;
  action: string;
  target: string;
}

export interface AuditLogPage {
  data: AuditLog[];
  pagination: Pagination;
}
