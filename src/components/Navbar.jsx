// components/Navbar.jsx
// Top navigation bar for the DSM Consumer Portal.
// Shows Dashboard and Performance links, consumer name, and logout.

import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navLinks = [
  { to: "/dashboard",   label: "Dashboard"   },
  { to: "/performance", label: "DSM Performance" },
];

export default function Navbar() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        {/* Brand */}
        <div style={styles.brand}>
          <span style={styles.brandIcon}>⚡</span>
          <div>
            <span style={styles.brandText}>DSM Portal</span>
            <span style={styles.brandSub}> · Smart Grid</span>
          </div>
        </div>

        {/* Nav links */}
        <div style={styles.links}>
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              style={({ isActive }) => ({
                ...styles.link,
                ...(isActive ? styles.linkActive : {}),
              })}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Right — meter id + name + logout */}
        <div style={styles.right}>
          <div style={styles.userInfo}>
            <span style={styles.userName}>{auth?.name ?? "Consumer"}</span>
            <span style={styles.meterId}>{auth?.meter_id ?? ""}</span>
          </div>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    backgroundColor: "#cbcbcb",
    borderBottom: "1px solid #30363d",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  inner: {
    maxWidth: 1100,
    margin: "0 auto",
    padding: "0 20px",
    height: 56,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexShrink: 0,
  },
  brandIcon: {
    fontSize: 20,
  },
  brandText: {
    fontWeight: 700,
    fontSize: 15,
    color: "#000000",
    letterSpacing: "-0.02em",
  },
  brandSub: {
    fontSize: 12,
    color: "#000000",
    fontWeight: 400,
  },
  links: {
    display: "flex",
    alignItems: "center",
    gap: 4,
  },
  link: {
    padding: "6px 14px",
    borderRadius: 6,
    fontSize: 13,
    fontWeight: 500,
    color: "#08090a",
    whiteSpace: "nowrap",
    transition: "color 0.15s, background 0.15s",
  },
  linkActive: {
    color: "#010202",
    backgroundColor: "#1c2128",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    flexShrink: 0,
  },
  userInfo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
  },
  userName: {
    fontSize: 13,
    color: "#000000",
    fontWeight: 500,
    lineHeight: 1.2,
  },
  meterId: {
    fontSize: 11,
    color: "#081421",
    fontFamily: "monospace",
  },
  logoutBtn: {
    background: "transparent",
    border: "1px solid #30363d",
    borderRadius: 6,
    color: "#0c1117",
    fontSize: 12,
    padding: "5px 12px",
    cursor: "pointer",
    transition: "all 0.15s",
    whiteSpace: "nowrap",
  },
};