import { apiPost, type UserProfile } from "./types";

export type AuthResult = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserProfile;
};

export function login(email: string, password: string): Promise<AuthResult> {
  return apiPost("/auth/login", { email, password });
}

export function refresh(refreshToken: string): Promise<AuthResult> {
  return apiPost("/auth/refresh", { refreshToken });
}

export function logout(refreshToken: string): Promise<void> {
  return apiPost("/auth/logout", { refreshToken });
}
