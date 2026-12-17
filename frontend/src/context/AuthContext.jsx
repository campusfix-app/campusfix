import { createContext, useContext, useEffect, useState } from "react";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const result = await loginUser(credentials);
    setUser(result.user);
    return result;
  }
  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isLoggedIn: Boolean(user),
    isAdmin: user?.role === "ADMIN",
  };
  async function logout() {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// The provider and hook are intentionally co-located as the auth context API.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
async function register(data) {
  await registerUser(data);
  return login({ userName: data.userName, password: data.password });
}
