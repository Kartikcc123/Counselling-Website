import React, { createContext, useCallback, useContext, useState } from 'react';
import type { AdminUserInfo } from '../types/site';

interface AdminAuthContextValue {
  token: string | null;
  admin: AdminUserInfo | null;
  isAuthenticated: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  setupInitialAdmin: (payload: {
    email: string;
    username: string;
    full_name: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  authFetch: (url: string, options?: RequestInit) => Promise<Response>;
  uploadImage: (file: File) => Promise<string>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  // Held strictly in React memory — never persisted to localStorage
  const [token, setToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AdminUserInfo | null>(null);

  const login = useCallback(async (identifier: string, password: string) => {
    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || 'Invalid credentials.');
    }
    setToken(json.token);
    setAdmin(json.admin);
  }, []);

  const setupInitialAdmin = useCallback(
    async (payload: { email: string; username: string; full_name: string; password: string }) => {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Unable to create administrator account.');
      }
      setToken(json.token);
      setAdmin(json.admin);
    },
    []
  );

  const logout = useCallback(async () => {
    if (token) {
      try {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors on sign out
      }
    }
    setToken(null);
    setAdmin(null);
  }, [token]);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers || {});
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(url, { ...options, headers });
      if (res.status === 401) {
        setToken(null);
        setAdmin(null);
      }
      return res;
    },
    [token]
  );

  const uploadImage = useCallback(
    async (file: File): Promise<string> => {
      if (!token) throw new Error('Not authenticated.');
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Image upload failed.');
      }
      return json.url as string;
    },
    [token]
  );

  return (
    <AdminAuthContext.Provider
      value={{
        token,
        admin,
        isAuthenticated: Boolean(token && admin),
        login,
        setupInitialAdmin,
        logout,
        authFetch,
        uploadImage,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
