// context/AuthContext.jsx
// Auth context for the DSM Consumer Portal.
// Login is mock-only for now (no auth endpoint on the DSM backend).
// When a meter-data backend is added, replace the mock check in login()
// with an axios.post() call.

import React, { createContext, useContext, useState } from "react";
import { mockConsumers } from "../mock/mockData";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem("dsm_consumer_auth");
    return stored ? JSON.parse(stored) : null;
  });

  const login = (meter_id, password) => {
    // ── MOCK CHECK ──────────────────────────────────────────────────────────
    // Replace with:
    // const res = await axios.post("/api/auth/login", { meter_id, password });
    // const { token, name } = res.data;
    const consumer = mockConsumers.find(
      (c) => c.meter_id === meter_id.toUpperCase() && c.password === password
    );

    if (consumer) {
      const session = {
        meter_id: consumer.meter_id,
        name: consumer.name,
        token: null, // will be a real JWT when backend auth is added
      };
      localStorage.setItem("dsm_consumer_auth", JSON.stringify(session));
      setAuth(session);
      return { success: true };
    }

    return { success: false, error: "Invalid Meter ID or password." };
  };

  const logout = () => {
    localStorage.removeItem("dsm_consumer_auth");
    setAuth(null);
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}