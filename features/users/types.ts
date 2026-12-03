import type { AuthUser } from "@/features/auth/types";
export type UserProfile = AuthUser;
export interface UpdateProfileInput {
  fullName: string;
  phoneNumber?: string;
}
export interface AdminUser extends UserProfile {
  _id: string;
  createdAt: string;
  role: "user" | "admin";
  status: "pending" | "active" | "suspended";
  currency?: "USD";
  balance?: string;
  updatedAt?: string;
}
export interface AdminUserBalance {
  currency: "USD";
  balance: string;
  reserved: string;
  invested: string;
}
export interface SetAdminUserBalanceInput {
  balance: string;
  reason?: string;
}
export interface ChangeUserStatusInput {
  status: "active" | "suspended";
}
export interface BulkMessageInput {
  all?: boolean;
  userIds?: string[];
  subject: string;
  message: string;
  from?: string;
}
export interface BulkMessageResult {
  queued: number;
  skipped: number;
}
