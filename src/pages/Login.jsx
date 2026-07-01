// pages/Login.jsx
// Login page for DSM Consumer Portal.
// Uses Meter ID + password authentication.
// Mock auth for now — replace login() in AuthContext when
// meter-data backend auth endpoint is available.

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [meterId, setMeterId] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const validate = () => {
    const errs = {};
    if (!meterId.trim()) errs.meterId = "Meter ID is required.";
    if (!password)       errs.password = "Password is required.";
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setServerError("");

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    const result = login(meterId.trim().toUpperCase(), password);
    if (result.success) {
      navigate("/dashboard");
    } else {
      setServerError(result.error);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Brand */}
        <div style={styles.brand}>
          <span style={styles.brandIcon}>⚡</span>
          <div>
            <h1 style={styles.brandName}>DSM Consumer Portal</h1>
            <p style={styles.brandTagline}>
              Demand-Side Management · Smart Grid Initiative
            </p>
          </div>
        </div>

        {/* Info banner */}
        <div style={styles.infoBanner}>
          <span>ℹ️</span>
          <p style={styles.infoText}>
            Log in with your Smart Meter ID and registered password to view
            your energy usage, earn DSM incentives, and submit your daily
            commitment.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="meter_id">Smart Meter ID</label>
            <input
              id="meter_id"
              type="text"
              value={meterId}
              onChange={(e) => setMeterId(e.target.value)}
              placeholder="e.g. MTR-001"
              autoComplete="username"
              style={{ textTransform: "uppercase" }}
            />
            {errors.meterId && (
              <span className="error-msg">{errors.meterId}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            {errors.password && (
              <span className="error-msg">{errors.password}</span>
            )}
          </div>

          {serverError && (
            <p className="error-msg" style={{ marginBottom: 12 }}>
              {serverError}
            </p>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", justifyContent: "center", padding: "11px" }}
          >
            Sign In
          </button>
        </form>

        {/* Demo hint */}
        <div style={styles.demoHint}>
          <p style={styles.demoTitle}>Demo credentials</p>
          <div style={styles.demoGrid}>
            <span style={styles.demoItem}>MTR-001 / Consumer1!</span>
            <span style={styles.demoItem}>MTR-002 / Consumer2!</span>
            <span style={styles.demoItem}>MTR-003 / Consumer3!</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0d1117",
    padding: 20,
  },
  card: {
    backgroundColor: "#161b22",
    border: "1px solid #30363d",
    borderRadius: 12,
    padding: "36px 32px",
    width: "100%",
    maxWidth: 460,
    boxShadow: "0 4px 32px rgba(0,0,0,0.5)",
  },
  brand: {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 20,
  },
  brandIcon: {
    fontSize: 32,
    lineHeight: 1,
    flexShrink: 0,
  },
  brandName: {
    fontSize: 20,
    fontWeight: 700,
    color: "#e6edf3",
    letterSpacing: "-0.02em",
    lineHeight: 1.2,
  },
  brandTagline: {
    fontSize: 12,
    color: "#8b949e",
    marginTop: 3,
  },
  infoBanner: {
    display: "flex",
    gap: 10,
    alignItems: "flex-start",
    backgroundColor: "rgba(31,111,235,0.08)",
    border: "1px solid rgba(31,111,235,0.2)",
    borderRadius: 8,
    padding: "10px 14px",
    marginBottom: 24,
  },
  infoText: {
    fontSize: 12,
    color: "#8b949e",
    lineHeight: 1.55,
  },
  demoHint: {
    marginTop: 20,
    backgroundColor: "#0d1117",
    border: "1px solid #30363d",
    borderRadius: 8,
    padding: "12px 14px",
  },
  demoTitle: {
    fontSize: 11,
    color: "#484f58",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    fontWeight: 600,
    marginBottom: 8,
  },
  demoGrid: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  demoItem: {
    fontSize: 12,
    color: "#8b949e",
    fontFamily: "monospace",
  },
};