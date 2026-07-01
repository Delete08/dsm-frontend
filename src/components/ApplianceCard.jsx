// components/ApplianceCard.jsx
// Displays a single smart appliance / smart plug.
// Shows name, location, current power draw, today's consumption,
// and a colour-coded status pill (on / standby / off).

import React from "react";

const statusDot = {
  on:      { color: "#2ea043", pulse: true  },
  standby: { color: "#d29922", pulse: false },
  off:     { color: "#484f58", pulse: false },
};

const statusLabel = {
  on:      "On",
  standby: "Standby",
  off:     "Off",
};

function formatWatts(w) {
  if (w >= 1000) return `${(w / 1000).toFixed(2)} kW`;
  return `${w} W`;
}

export default function ApplianceCard({ appliance }) {
  const { name, icon, status, current_power_w, today_kwh, location } = appliance;
  const dot = statusDot[status] ?? statusDot.off;

  // Power bar — max 3000W for scale
  const barPct = Math.min((current_power_w / 3000) * 100, 100);
  const barColor =
    barPct > 70 ? "#da3633" : barPct > 40 ? "#d29922" : "#2ea043";

  return (
    <div className={`appliance-card ${status}`}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.nameRow}>
          <span style={styles.icon}>{icon}</span>
          <div>
            <p style={styles.name}>{name}</p>
            <p style={styles.location}>{location}</p>
          </div>
        </div>
        <span className={`status-pill ${status}`}>
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              backgroundColor: dot.color,
              display: "inline-block",
              flexShrink: 0,
            }}
          />
          {statusLabel[status]}
        </span>
      </div>

      {/* Power bar */}
      <div style={styles.barWrapper}>
        <div
          style={{
            ...styles.barFill,
            width: `${barPct}%`,
            backgroundColor: barColor,
          }}
        />
      </div>

      {/* Readings */}
      <div style={styles.readings}>
        <div style={styles.readingItem}>
          <span style={styles.readingLabel}>Now</span>
          <span
            style={{
              ...styles.readingValue,
              color: status === "on" ? "#000000" : "#484f58",
            }}
          >
            {formatWatts(current_power_w)}
          </span>
        </div>
        <div style={styles.readingItem}>
          <span style={styles.readingLabel}>Today</span>
          <span style={styles.readingValue}>{today_kwh} kWh</span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  nameRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  icon: {
    fontSize: 24,
    lineHeight: 1,
    flexShrink: 0,
  },
  name: {
    fontSize: 13,
    fontWeight: 600,
    color: "#000000",
    lineHeight: 1.2,
  },
  location: {
    fontSize: 11,
    color: "#000000",
    marginTop: 1,
  },
  barWrapper: {
    height: 4,
    backgroundColor: "#0d1117",
    borderRadius: 2,
    overflow: "hidden",
    border: "1px solid #30363d",
  },
  barFill: {
    height: "100%",
    borderRadius: 2,
    transition: "width 0.5s ease",
  },
  readings: {
    display: "flex",
    justifyContent: "space-between",
    gap: 8,
  },
  readingItem: {
    display: "flex",
    flexDirection: "column",
    gap: 1,
  },
  readingLabel: {
    fontSize: 10,
    color: "#010202",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    fontWeight: 600,
  },
  readingValue: {
    fontSize: 14,
    fontWeight: 600,
    color: "#000000",
  },
};