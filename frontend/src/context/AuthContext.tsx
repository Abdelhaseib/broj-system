import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/endpoints";
import { clearTokens, getTokens, setTokens } from "../api/client";
import type { User } from "../types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  adminLogin: (email: string, password: string) => Promise<User>;
  register: (payload: {
    email: string;
    full_name: string;
    phone: string;
    password: string;
    password_confirm: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    const { access } = getTokens();
    if (!access) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await api.getProfile();
      setUser(profile);
    } catch {
      clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    setTokens(res.access, res.refresh);
    setUser(res.user);
    return res.user;
  };

  const adminLogin = async (email: string, password: string) => {
    const res = await api.adminLogin(email, password);
    setTokens(res.access, res.refresh);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload: {
    email: string;
    full_name: string;
    phone: string;
    password: string;
    password_confirm: string;
  }) => {
    const res = await api.register(payload);
    setTokens(res.access, res.refresh);
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    const { refresh } = getTokens();
    try {
      await api.logout(refresh);
    } catch {
      // Ignore logout network failures and clear local tokens
    }
    clearTokens();
    setUser(null);
  };

  const isAdmin = Boolean(
    user && (user.is_staff || user.role === "admin" || user.role === "staff")
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        login,
        adminLogin,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
