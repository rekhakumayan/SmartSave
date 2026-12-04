import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, TOKEN_KEY, USER_KEY } from '../api/client';
import type { TokenResponse, User } from '../types/smartsave';

export type AppLang = 'en' | 'hi';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isDark: boolean;
  lang: AppLang;
  toggleTheme: () => void;
  toggleLang: () => void;
  setLang: (lang: AppLang) => void;
  t: (en: string, hi: string) => string;
  setSession: (res: TokenResponse) => void;
  updateUser: (u: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadUser(): User | null {
  if (typeof localStorage === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(loadUser);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem('smartsave_theme') === 'dark';
  });
  const [lang, setLang] = useState<AppLang>(() => {
    if (typeof localStorage === 'undefined') return 'en';
    return localStorage.getItem('smartsave_lang') === 'hi' ? 'hi' : 'en';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('smartsave_theme', isDark ? 'dark' : 'light');
    }
  }, [isDark]);

  useEffect(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('smartsave_lang', lang);
    }
  }, [lang]);

  useEffect(() => {
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
    if (token && !user) {
      api.me().then(setUser).catch(() => {});
    }
  }, [user]);

  const setSession = (res: TokenResponse) => {
    localStorage.setItem(TOKEN_KEY, res.access_token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    setUser(res.user);
  };

  const updateUser = (u: User) => {
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(
          typeof localStorage !== 'undefined' && localStorage.getItem(TOKEN_KEY) && user
        ),
        isDark,
        lang,
        toggleTheme: () => setIsDark((prev) => !prev),
        toggleLang: () => setLang((prev) => (prev === 'en' ? 'hi' : 'en')),
        setLang,
        t: (en: string, hi: string) => (lang === 'hi' ? hi : en),
        setSession,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
