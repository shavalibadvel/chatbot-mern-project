import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api/client.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // Bumped on login/logout so a slow initial /me can't overwrite newer state.
  const version = useRef(0);

  useEffect(() => {
    const startedAt = version.current;
    api
      .me()
      .then((me) => {
        if (version.current === startedAt) setUser(me);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (credentials) => {
    version.current += 1;
    await api.login(credentials);
    try {
      setUser(await api.me());
    } catch (error) {
      if (error.status === 401) {
        throw new Error(
          "Signed in, but the auth cookie was not accepted. Check that /api/users/login sets the accessToken cookie."
        );
      }
      throw error;
    }
  }, []);

  const clearSession = useCallback(() => {
    version.current += 1;
    setUser(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Sign out locally even if the server call fails.
    }
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ user, loading, login, logout, clearSession }),
    [user, loading, login, logout, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
