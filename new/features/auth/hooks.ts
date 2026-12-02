"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api/axios";
import type {
  ConfirmInput,
  ForgotPasswordInput,
  LoginInput,
  RecoverInput,
  RegisterInput,
  ResetPasswordInput,
  AuthUser,
} from "./types";
import type { ApiSuccess } from "@/shared/types/api";
import { authFlow, extractUser } from "./utils";
import { useAuthStore } from "./store";
export const authKeys = { me: ["auth", "me"] as const };
async function getVerifiedSessionUser(): Promise<AuthUser> {
  const { data } = await api.get("/api/v1/users/me");
  const user = extractUser(data);
  if (!user) {
    throw new Error("The session response did not include a user.");
  }
  return user;
}
export function useMe(options: { enabled?: boolean } = {}) {
  const setUser = useAuthStore((s) => s.setUser);
  const clearUser = useAuthStore((s) => s.clearUser);
  return useQuery({
    queryKey: authKeys.me,
    queryFn: async () => {
      try {
        const { data } = await api.get("/api/v1/users/me");
        const user = extractUser(data);
        if (!user) {
          throw new Error("The profile response did not include a user.");
        }
        setUser(user);
        return user;
      } catch (error) {
        clearUser();
        throw error;
      }
    },
    retry: false,
    ...options,
  });
}
export function useLogin() {
  const qc = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: async (input: LoginInput) => {
      const result = authFlow(
        (await api.post("/api/v1/auth/login", input)).data,
      );
      if (result.challenge || !result.user) return result;
      return { user: await getVerifiedSessionUser() };
    },
    onSuccess: (result) => {
      const user = extractUser(result);
      if (user) {
        setUser(user);
        qc.setQueryData(authKeys.me, user);
      }
    },
  });
}
export function useRegister() {
  return useMutation({
    mutationFn: async (input: RegisterInput) =>
      authFlow((await api.post("/api/v1/auth/register", input)).data),
  });
}
export function useConfirmRegistration() {
  const qc = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: async (input: ConfirmInput) => {
      const result = authFlow(
        (await api.post("/api/v1/auth/confirm", input)).data,
      );
      if (!result.user) return result;
      return { user: await getVerifiedSessionUser() };
    },
    onSuccess: (result) => {
      const user = extractUser(result);
      if (user) {
        setUser(user);
        qc.setQueryData<AuthUser>(authKeys.me, user);
      }
    },
  });
}
export function useRecoverAccount() {
  return useMutation({
    mutationFn: async (input: RecoverInput) =>
      authFlow((await api.post("/api/v1/auth/recover", input)).data),
  });
}
export function useForgotPassword() {
  return useMutation({
    mutationFn: async (input: ForgotPasswordInput) =>
      (await api.post("/api/v1/auth/forgot-password", input)).data,
  });
}
export function useResetPassword() {
  return useMutation({
    mutationFn: async (input: ResetPasswordInput) =>
      (await api.post("/api/v1/auth/reset-password", input)).data,
  });
}
export function useRefreshSession() {
  return useMutation({
    mutationFn: async () => (await api.post("/api/v1/auth/refresh")).data,
  });
}
export function useLogout() {
  const qc = useQueryClient();
  const clearUser = useAuthStore((s) => s.clearUser);
  return useMutation({
    mutationFn: async () => (await api.post("/api/v1/auth/logout")).data,
    onSettled: () => {
      clearUser();
      qc.removeQueries({ queryKey: authKeys.me });
    },
  });
}
export function useChangePassword() {
  const qc = useQueryClient();
  const clearUser = useAuthStore((s) => s.clearUser);
  return useMutation({
    mutationFn: async (input: {
      currentPassword: string;
      password: string;
      confirmPassword: string;
    }) =>
      (await api.patch<ApiSuccess>("/api/v1/auth/change-password", input)).data,
    onSuccess: () => {
      clearUser();
      qc.removeQueries({ queryKey: authKeys.me });
    },
  });
}
