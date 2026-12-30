import { apiPost, type UserProfile } from "./types";

export type AuthResult = {
  accessToken: string;
  refreshToken?: string | null;
  tokenType: string;
  expiresIn: number;
  user: UserProfile;
};

export function login(email: string, password: string): Promise<AuthResult> {
  return apiPost("/auth/login", { email, password });
}

export function refresh(refreshToken?: string): Promise<AuthResult> {
  return apiPost("/auth/refresh", refreshToken ? { refreshToken } : {});
}

export function logout(refreshToken?: string): Promise<void> {
  return apiPost("/auth/logout", refreshToken ? { refreshToken } : {});
}

export function loginWithGoogle(idToken: string): Promise<AuthResult> {
  return apiPost("/auth/google", { idToken });
}

export function loginWithFacebook(accessToken: string): Promise<AuthResult> {
  return apiPost("/auth/facebook", { accessToken });
}

export function loginWithApple(idToken: string, fullName?: string): Promise<AuthResult> {
  return apiPost("/auth/apple", { idToken, fullName });
}

export function exchangeOAuthCode(
  provider: string,
  payload: { code?: string; redirectUri?: string; idToken?: string; fullName?: string },
): Promise<AuthResult> {
  return apiPost(`/auth/oauth/${encodeURIComponent(provider)}/callback`, payload);
}