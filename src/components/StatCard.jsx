// components/StatCard.jsx
// Reusable stat card for the dashboard top strip.
// Shows a label, large value, optional unit, and optional sub-text.

import React from "react";

export default function StatCard({
  label,
  value,
  unit,
  sub,
  accentColor,
  icon,
}) {
  return (
    <div className="stat-card">
      <div style={styles.top}>
        <span className="stat-label">{label}</span>
        {icon && <span style={styles.icon}>{icon}</span>}
      </div>
      <div style={styles.valueRow}>
        <span
          className="stat-value"
          style={accentColor ? { color: accentColor } : {}}
        >
          {value}
        </span>
        {unit && <span className="stat-unit">{unit}</span>}
      </div>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  );
}

const styles = {
  top: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  icon: {
    fontSize: 16,
    opacity: 0.7,
  },
  valueRow: {
    display: "flex",
    alignItems: "baseline",
    gap: 5,
    flexWrap: "wrap",
  },
};