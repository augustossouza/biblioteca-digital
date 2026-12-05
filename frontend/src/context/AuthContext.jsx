import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loginAccount, registerAccount } from '../services/authService.js';
import {
  clearAuthSession,
  readAuthToken,
  readAuthUser,
  saveAuthSession,
} from '../utils/authStorage.js';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const stored = readAuthUser();
    return stored ? JSON.parse(stored) : null;
  } catch {
    clearAuthSession();
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(readAuthToken);

  const saveSession = (session) => {
    const profile = {
      userId: session.userId,
      fullName: session.fullName,
      email: session.email,
    };
    saveAuthSession(session.token, profile);
    setToken(session.token);
    setUser(profile);
  };

  const login = async (credentials) => saveSession(await loginAccount(credentials));
  const register = async (details) => saveSession(await registerAccount(details));
  const logout = () => {
    clearAuthSession();
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    window.addEventListener('biblioteca:unauthorized', logout);
    return () => window.removeEventListener('biblioteca:unauthorized', logout);
  }, []);

  const value = useMemo(
    () => ({ user, token, isAuthenticated: Boolean(token && user), login, register, logout }),
    [user, token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }
  return context;
}
