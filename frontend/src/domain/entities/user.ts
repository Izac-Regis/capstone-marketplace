import type { IsoDateString } from "./common";

export type UserRole = "CONSUMER" | "SELLER" | "ADMIN";

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface User extends UserSummary {
  createdAt: IsoDateString;
  avatarUrl?: string | null;
}

export interface LoginInput {
  email: string;
  password: string;
}

// resposta do backend; o token fica só no BFF
export interface BackendLoginResult {
  token: string;
  tipoToken: string;
  expiresIn: IsoDateString;
  user: UserSummary;
}

export interface LoginSession {
  user: UserSummary;
  expiresIn: IsoDateString;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  name: string;
}

export interface UpdatePasswordInput {
  password: string;
}
