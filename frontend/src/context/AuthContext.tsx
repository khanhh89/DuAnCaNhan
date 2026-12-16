import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { login as loginApi, logout as logoutApi } from "../api/auth";
import type { UserProfile } from "../api/types";

export type User = UserProfile;

type AuthContextValue = {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function clearLocalAuth() {
  localStorage.removeItem("repairhub.accessToken");
  localStorage.removeItem("repairhub.refreshToken");
  localStorage.removeItem("repairhub.user");
}

function getStoredUser(): User | null {
  if (!localStorage.getItem("repairhub.accessToken")) return null;
  const saved = localStorage.getItem("repairhub.user");
  if (!saved) return null;
  try {
    return JSON.parse(saved) as User;
  } catch {
    clearLocalAuth();
    return null;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(getStoredUser);

  useEffect(() => {
    const clearSession = () => {
      clearLocalAuth();
      sessionStorage.setItem(
        "repairhub.logoutMessage",
        "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại."
      );
      setUser(null);
    };
    window.addEventListener("repairhub:unauthorized", clearSession);
    return () => window.removeEventListener("repairhub:unauthorized", clearSession);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    const result = await loginApi(email, password);
    localStorage.setItem("repairhub.accessToken", result.accessToken);
    localStorage.setItem("repairhub.refreshToken", result.refreshToken);
    localStorage.setItem("repairhub.user", JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    const refreshToken = localStorage.getItem("repairhub.refreshToken");
    try {
      if (refreshToken) await logoutApi(refreshToken);
    } finally {
      clearLocalAuth();
      sessionStorage.setItem("repairhub.logoutMessage", "Bạn đã đăng xuất khỏi hệ thống.");
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}