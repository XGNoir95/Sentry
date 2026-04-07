import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authAPI } from "../services/api";

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ── Bootstrap: check if token exists and validate ────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("sentry_token");
    const savedUser = localStorage.getItem("sentry_user");

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("sentry_token");
        localStorage.removeItem("sentry_user");
      }
    }
    setLoading(false);
  }, []);

  // ── Login ────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password, portal) => {
    const res = await authAPI.login({ email, password, portal });
    const { token, user: userData } = res.data.data;
    localStorage.setItem("sentry_token", token);
    localStorage.setItem("sentry_user", JSON.stringify(userData));
    setUser(userData);
    return userData;
  }, []);

  // ── Signup ───────────────────────────────────────────────────────────────
  const signup = useCallback(async (formData) => {
    const res = await authAPI.signup(formData);
    const { token, user: userData } = res.data.data;
    localStorage.setItem("sentry_token", token);
    localStorage.setItem("sentry_user", JSON.stringify(userData));
    setUser(userData);
    return userData;
  }, []);

  // ── Logout ───────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem("sentry_token");
    localStorage.removeItem("sentry_user");
    setUser(null);
  }, []);

  // ── Refresh user data ────────────────────────────────────────────────────
  const refreshUser = useCallback(async () => {
    try {
      const res = await authAPI.getMe();
      const userData = res.data.data.user;
      localStorage.setItem("sentry_user", JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch {
      logout();
      return null;
    }
  }, [logout]);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
