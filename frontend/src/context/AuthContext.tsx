import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";

export type User = { id: string; fullName: string; email: string; role: string; branchId?: string };
type AuthContextValue = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function getStoredUser(): User | null {
  if (!localStorage.getItem("repairhub.accessToken")) return null;
  const saved = localStorage.getItem("repairhub.user");
  if (!saved) return null;
  try {
    return JSON.parse(saved) as User;
  } catch {
    localStorage.removeItem("repairhub.user");
    localStorage.removeItem("repairhub.accessToken");
    localStorage.removeItem("repairhub.refreshToken");
    return null;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(getStoredUser);

  useEffect(() => {
    const clearSession = () => setUser(null);
    window.addEventListener("repairhub:unauthorized", clearSession);
    return () => window.removeEventListener("repairhub:unauthorized", clearSession);
  }, []);

  async function login(email: string, password: string) {
    const response = await api.post<{ data: { accessToken: string; refreshToken: string; user: User } }>("/auth/login", {
      email,
      password,
    });
    const result = response.data.data;
    localStorage.setItem("repairhub.accessToken", result.accessToken);
    localStorage.setItem("repairhub.refreshToken", result.refreshToken);
    localStorage.setItem("repairhub.user", JSON.stringify(result.user));
    setUser(result.user);
  }

  async function logout() {
    const refreshToken = localStorage.getItem("repairhub.refreshToken");
    try {
      if (refreshToken) await api.post("/auth/logout", { refreshToken });
    } finally {
      localStorage.removeItem("repairhub.accessToken");
      localStorage.removeItem("repairhub.refreshToken");
      localStorage.removeItem("repairhub.user");
      setUser(null);
    }
  }

  const value = useMemo(() => ({ user, login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
