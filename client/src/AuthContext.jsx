import { createContext, useContext, useEffect, useState } from "react";
import api from "./api";
const Ctx = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("hf_user"));
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem("hf_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((r) => {
        setUser(r.user);
        localStorage.setItem("hf_user", JSON.stringify(r.user));
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);
  const login = async (credentials) => {
    const r = await api.post("/auth/login", credentials);
    localStorage.setItem("hf_token", r.token);
    localStorage.setItem("hf_user", JSON.stringify(r.user));
    setUser(r.user);
    return r.user;
  };
  const register = async (data) => {
    return api.post("/auth/register", data);
  };
  const logout = () => {
    localStorage.removeItem("hf_token");
    localStorage.removeItem("hf_user");
    setUser(null);
  };
  return (
    <Ctx.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </Ctx.Provider>
  );
}
export const useAuth = () => useContext(Ctx);
