import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/auth.service';

/**
 * AuthContext — global authentication state.
 *
 * HOW IT WORKS:
 * On mount, checks localStorage for 'repurify_token'.
 * If found, calls GET /api/auth/me to verify token is still valid
 * and loads the full user object (name, email, plan, usage).
 *
 * This means refreshing the page never logs the user out —
 * as long as their token hasn't expired (7 days default).
 *
 * All pages wrapped in <ProtectedRoute> check isAuthenticated here.
 * If false → redirect to /login automatically.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('repurify_token');
    if (!token) { setLoading(false); return; }
    authService.getMe()
      .then(setUser)
      .catch(() => localStorage.removeItem('repurify_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password);
    setUser(data.user);
    return data;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const data = await authService.register(name, email, password);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const updated = await authService.getMe();
    setUser(updated);
    return updated;
  }, []);

  return (
    <AuthContext.Provider value={{
      user, loading,
      login, register, logout, refreshUser,
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
