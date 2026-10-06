import { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import { authService } from "./auth.service";

const AuthContext = createContext(null);

const userFrom = (response) => response?.data?.data?.user || null;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = useCallback(
    () =>
      authService
        .getMe()
        .then((r) => setUser(userFrom(r)))
        .catch(() => setUser(null))
        .finally(() => setIsLoading(false)),
    [],
  );

  useEffect(() => {
    let cancelled = false;
    authService
      .getMe()
      .then((r) => !cancelled && setUser(userFrom(r)))
      .catch(() => !cancelled && setUser(null))
      .finally(() => !cancelled && setIsLoading(false));
    const onLogout = () => setUser(null);
    window.addEventListener("auth:logout", onLogout);
    return () => {
      cancelled = true;
      window.removeEventListener("auth:logout", onLogout);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const u = userFrom(await authService.login(credentials));
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      isAuthenticated: !!user,
      isAdmin: user?.role === "ADMIN",
      isEmployee: user?.role === "EMPLOYEE",
      isBuilder: user?.role === "BUILDER",
      isLoading,
      login,
      logout,
      checkAuth,
    }),
    [user, isLoading, login, logout, checkAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an <AuthProvider>");
  return ctx;
};
