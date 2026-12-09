import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, setAccessTokenGetter } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // El Access Token y el usuario viven exclusivamente en memoria JS (nunca en localStorage/sessionStorage)
  const [accessToken, setAccessToken] = useState(null);
  const [user, setUser] = useState(null);
  const tokenRef = useRef(null);

  useEffect(() => {
    tokenRef.current = accessToken;
  }, [accessToken]);

  useEffect(() => {
    setAccessTokenGetter(() => tokenRef.current);
    return () => setAccessTokenGetter(() => null);
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const response = await api.post('/auth/login', {
      email: email.trim().toLowerCase(),
      password
    });

    const { accessToken: nextToken, user: nextUser } = response.data.data;
    tokenRef.current = nextToken;
    setAccessToken(nextToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const clearSession = useCallback(() => {
    tokenRef.current = null;
    setAccessToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(accessToken && user),
      login,
      clearSession
    }),
    [user, accessToken, login, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider.');
  }
  return ctx;
}
