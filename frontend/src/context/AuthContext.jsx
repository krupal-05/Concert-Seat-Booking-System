import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";
import { authService } from "../api/services";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("concertx_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() =>
    localStorage.getItem("concertx_token")
  );
  const [loading, setLoading] = useState(Boolean(token));

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem("concertx_token", nextToken);
    localStorage.setItem("concertx_user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("concertx_token");
    localStorage.removeItem("concertx_user");
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener("concertx:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("concertx:unauthorized", handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    authService
      .getMe()
      .then((res) => {
        if (active && res?.data) {
          setUser(res.data);
          localStorage.setItem("concertx_user", JSON.stringify(res.data));
        }
      })
      .catch(() => {
        if (active) logout();
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, logout]);

  const login = useCallback(
    async (credentials) => {
      const res = await authService.login(credentials);
      persistSession(res.token, res.data);
      return res;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const res = await authService.register(payload);
      if (res.token && res.data) {
        persistSession(res.token, res.data);
      }
      return res;
    },
    [persistSession]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
};
