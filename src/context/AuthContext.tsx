"use client";
import { createContext, useContext, useState, useEffect } from "react";

type AuthContextType = {
  isLoggedIn: boolean;
  authReady: boolean;
  login: () => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

function getStoredToken(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return !!localStorage.getItem("token");
  } catch {
    return false;
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => getStoredToken());
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    setIsLoggedIn(getStoredToken());
    setAuthReady(true);
  }, []);

  // Sync logout across tabs: only when user clicks Logout in another tab
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "token") {
        const token = e.newValue;
        if (!token) setIsLoggedIn(false);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = () => {
    // callers usually set token in localStorage before calling login;
    // ensure state matches stored token
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    setIsLoggedIn(!!token);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, authReady, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be inside AuthProvider");
  return context;
};
