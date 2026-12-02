export type UserRole = "user" | "admin";
export interface AuthUser {
  id?: string;
  _id?: string;
  fullName: string;
  email: string;
  role: UserRole;
  phoneNumber?: string | null;
  status?: "pending" | "active" | "suspended";
  createdAt?: string;
  updatedAt?: string;
}
export interface LoginInput {
  email: string;
  password: string;
}
export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}
export interface ConfirmInput {
  challengeToken: string;
  answers: Array<{
    position: number;
    word: string;
  }>;
}
export interface RecoverInput {
  email: string;
  phrase: string;
  password: string;
  confirmPassword: string;
}
export interface ForgotPasswordInput {
  email: string;
}
export interface ResetPasswordInput {
  token: string;
  password: string;
  confirmPassword: string;
}
export interface RecoveryChallenge {
  recoveryPhrase: string[];
  positions: number[];
  challengeToken: string;
}
export interface AuthFlowResponse {
  user?: AuthUser;
  challenge?: RecoveryChallenge;
}
export interface AuthSuccess {
  user: AuthUser;
}
export interface AuthState {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  clearUser: () => void;
}
