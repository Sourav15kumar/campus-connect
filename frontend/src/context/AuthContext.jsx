import React, { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [college, setCollege] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [isLoading, setIsLoading] = useState(true);

  // Load session on startup if token exists
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem("token");
      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const userData = await authAPI.getMe();
        setUser(userData);
        if (userData.collegeDetails) {
          setCollege(userData.collegeDetails);
        }
      } catch (error) {
        console.warn("Session expired or invalid, logging out:", error.message);
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
        setCollege(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, [token]);

  const login = async (credentials) => {
    const res = await authAPI.login(credentials);
    localStorage.setItem("token", res.token);
    setToken(res.token);
    setUser(res);
    if (res.college) {
      setCollege(res.college);
    }
    return res;
  };

  const register = async (userData) => {
    const res = await authAPI.register(userData);
    localStorage.setItem("token", res.token);
    setToken(res.token);
    setUser(res);
    return res;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setCollege(null);
  };

  const refreshUser = async () => {
    try {
      const userData = await authAPI.getMe();
      setUser(userData);
      if (userData.collegeDetails) {
        setCollege(userData.collegeDetails);
      }
      return userData;
    } catch (err) {
      console.error("Failed to refresh user session", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        college,
        token,
        isAuthenticated: !!user && !!token,
        role: user?.role || null,
        status: user?.status || null,
        collegeCode: user?.collegeCode || null,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
