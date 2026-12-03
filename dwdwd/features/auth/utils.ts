import type { AuthFlowResponse, AuthUser, UserRole } from "./types";
export function extractUser(value: unknown): AuthUser | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const candidate = (record.user ??
    (record.data as Record<string, unknown> | undefined)?.user ??
    record.data ??
    record) as Record<string, unknown>;
  if (
    !candidate ||
    typeof candidate !== "object" ||
    typeof candidate.email !== "string"
  )
    return null;
  const role = String(candidate.role ?? "user").toLowerCase();
  return {
    id: String(candidate.id ?? candidate._id ?? ""),
    fullName: String(candidate.fullName ?? candidate.name ?? ""),
    email: candidate.email,
    role: role === "admin" ? "admin" : "user",
    phoneNumber:
      typeof candidate.phoneNumber === "string" ? candidate.phoneNumber : null,
    status: candidate.status === "suspended" ? "suspended" : "active",
  };
}
export function authFlow(value: unknown): AuthFlowResponse {
  if (value && typeof value === "object") {
    const response = value as AuthFlowResponse & {
      recoveryPhrase?: string[];
      challengeToken?: string;
      positions?: number[];
    };
    if (response.challenge) return response;
    if (
      response.challengeToken &&
      response.recoveryPhrase &&
      response.positions
    ) {
      return {
        user: response.user,
        challenge: {
          challengeToken: response.challengeToken,
          recoveryPhrase: response.recoveryPhrase,
          positions: response.positions,
        },
      };
    }
    return { user: response.user };
  }
  return {};
}
export function homeForRole(role: UserRole) {
  return role === "admin" ? "/admin/dashboard" : "/user/dashboard";
}

export function destinationForUser(user: Pick<AuthUser, "role" | "status">) {
  return user.status === "suspended" ? "/suspended" : homeForRole(user.role);
}
