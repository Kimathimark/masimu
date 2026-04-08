import React, { createContext, useContext, useState, ReactNode } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, phone: string, password: string) => Promise<void>;
  logout: () => void;
  showAuthModal: boolean;
  setShowAuthModal: (v: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  });
  const [showAuthModal, setShowAuthModal] = useState(false);

  const login = async (email: string, _password: string) => {
    // In prod: POST /api/auth/login
    await new Promise((r) => setTimeout(r, 800));
    const u: User = { id: Date.now().toString(), name: email.split("@")[0], email };
    setUser(u);
    localStorage.setItem("user", JSON.stringify(u));
    setShowAuthModal(false);
  };

  const signup = async (name: string, email: string, phone: string, _password: string) => {
    // In prod: POST /api/auth/signup
    await new Promise((r) => setTimeout(r, 800));
    const u: User = { id: Date.now().toString(), name, email, phone };
    setUser(u);
    localStorage.setItem("user", JSON.stringify(u));
    setShowAuthModal(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, showAuthModal, setShowAuthModal }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
