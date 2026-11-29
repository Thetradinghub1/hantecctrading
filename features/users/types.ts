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
  updatedAt?: string;
}
export interface ChangeUserStatusInput {
  status: "active" | "suspended";
}
