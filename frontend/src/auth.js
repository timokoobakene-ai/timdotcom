import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "@/api";
import { Navigate, useLocation } from "react-router-dom";

const AuthContext = createContext({ user: null, loading: true, login: async () => {}, logout: () => {} });

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const token = window.localStorage.getItem("tdc_token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data);
    } catch (e) {
      window.localStorage.removeItem("tdc_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (username, password) => {
    const { data } = await api.post("/auth/login", { username, password });
    window.localStorage.setItem("tdc_token", data.access_token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    window.localStorage.removeItem("tdc_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading)
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-neutral-400 flex items-center justify-center font-mono-tech text-xs">
        // CHECKING SESSION…
      </div>
    );
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location }} />;
  return children;
};
