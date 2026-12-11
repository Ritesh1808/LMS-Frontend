import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService, lmsService } from '../services/lmsService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const session = authService.getStoredSession();
    setUser(session?.user || null);
    setAuthReady(true);
  }, []);

  const login = useCallback(async (credentials) => {
    const session = await authService.login(credentials);
    setUser(session.user);
    return session.user;
  }, []);

  const registerStudent = useCallback(async (payload) => {
    const session = await authService.registerStudent(payload);
    setUser(session.user);
    return session.user;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) throw new Error('Not authenticated');
      const updated = await lmsService.updateUser(user.id, updates, user);
      const { password: _pwd, ...safeUser } = updated;
      setUser(safeUser);
      return safeUser;
    },
    [user]
  );

  const refreshCurrentUser = useCallback(() => {
    const session = authService.getStoredSession();
    setUser(session?.user || null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAuthenticated: Boolean(user),
        login,
        registerStudent,
        logout,
        updateProfile,
        refreshCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
