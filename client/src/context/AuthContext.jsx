import { createContext, useEffect, useState } from "react";
import api from "../api/api";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncCurrentUser = async () => {
    const token = localStorage.getItem("smart_hospital_token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
      setProfile(data.profile);
    } catch (error) {
      localStorage.removeItem("smart_hospital_token");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    syncCurrentUser();
  }, []);

  const login = async (payload) => {
    const { data } = await api.post("/auth/login", payload);
    localStorage.setItem("smart_hospital_token", data.token);
    setUser(data.user);
    await syncCurrentUser();
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("smart_hospital_token", data.token);
    setUser(data.user);
    await syncCurrentUser();
  };

  const logout = () => {
    localStorage.removeItem("smart_hospital_token");
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, register, logout, refresh: syncCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};
